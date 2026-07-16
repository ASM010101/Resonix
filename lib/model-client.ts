const KOKORO_URL      = process.env.MODEL_SERVER_URL     || "http://localhost:8880";
const POCKET_TTS_URL  = process.env.POCKET_TTS_URL       || "http://localhost:8882";
const MODEL_API_KEY   = process.env.MODEL_SERVER_API_KEY || "";

/** Auth header for internal model servers */
export function modelHeaders(extra: Record<string, string> = {}): Record<string, string> {
  if (!MODEL_API_KEY) {
    throw new Error("MODEL_SERVER_API_KEY is required to call internal model services")
  }
  return { ...extra, Authorization: `Bearer ${MODEL_API_KEY}` }
}

// Native Pocket TTS voice IDs (kyutai built-in voices)
const POCKET_TTS_VOICES = new Set([
  "alba", "cosette", "fantine", "eponine", "azelma",  // female
  "marius", "javert", "jean",                          // male
]);

function isPocketTTSVoice(voiceId: string): boolean {
  return POCKET_TTS_VOICES.has(voiceId);
}

// ─── Request / Response Types ─────────────────────────────────────────────────

export interface TTSRequest {
  text: string;
  voice_id: string;
  model_id?: string;
  speed?: number;
  volume?: number;
  response_format?: "mp3" | "wav" | "opus" | "flac" | "pcm";
  lang_code?: string;
}

export interface TTSResponse {
  audio_url?: string;
  audio_base64?: string;
  duration_seconds: number;
  char_count: number;
  model_used: string;
}

export interface VoiceInfo {
  id: string;
  name: string;
  language: string;
  gender: string;
  model_id: string;
  preview_url?: string;
  tags: string[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function wavDuration(bytes: ArrayBuffer): number {
  return Math.max(0, bytes.byteLength - 44) / (24000 * 2);
}

// ─── Model Client ─────────────────────────────────────────────────────────────

export const modelClient = {
  /**
   * Generate speech.
   * Pocket TTS native voices → Pocket TTS (275ms TTFB, CPU).
   * All others → Kokoro Docker (GPU, multilingual).
   */
  async generateSpeech(request: TTSRequest): Promise<TTSResponse> {
    if (isPocketTTSVoice(request.voice_id)) {
      return modelClient._generatePocketTTS(request);
    }
    return modelClient._generateKokoro(request);
  },

  async _generatePocketTTS(request: TTSRequest): Promise<TTSResponse> {
    const fd = new FormData();
    fd.append("input", request.text);
    fd.append("voice", request.voice_id);
    fd.append("speed", String(request.speed ?? 1.0));

    const response = await fetch(`${POCKET_TTS_URL}/v1/audio/speech`, {
      method: "POST",
      headers: modelHeaders(),
      body: fd,
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok) {
      const err = await response.text().catch(() => response.statusText);
      throw new Error(`Pocket TTS error ${response.status}: ${err}`);
    }
    const buffer = await response.arrayBuffer();
    return {
      audio_base64: Buffer.from(buffer).toString("base64"),
      duration_seconds: parseFloat(wavDuration(buffer).toFixed(2)),
      char_count: request.text.length,
      model_used: "pocket-tts",
    };
  },

  async _generateKokoro(request: TTSRequest): Promise<TTSResponse> {
    const format = request.response_format ?? "wav";
    const body: Record<string, unknown> = {
      model: "kokoro",
      input: request.text,
      voice: request.voice_id,
      response_format: format,
      speed: request.speed ?? 1.0,
      stream: false,
    };
    if (request.lang_code) body.lang_code = request.lang_code;
    if (request.volume && request.volume !== 1.0) body.volume_multiplier = request.volume;

    const response = await fetch(`${KOKORO_URL}/v1/audio/speech`, {
      method: "POST",
      headers: modelHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok) {
      const err = await response.text().catch(() => response.statusText);
      throw new Error(`Kokoro error ${response.status}: ${err}`);
    }
    const buffer = await response.arrayBuffer();
    return {
      audio_base64: Buffer.from(buffer).toString("base64"),
      duration_seconds: parseFloat(wavDuration(buffer).toFixed(2)),
      char_count: request.text.length,
      model_used: "kokoro-82m",
    };
  },

  /**
   * Stream speech — supports BOTH Pocket TTS and Kokoro voices.
   * Pocket TTS: length-prefixed WAV chunks (binary stream)
   * Kokoro: native streaming via stream=true (audio chunks)
   */
  async streamSpeech(request: TTSRequest): Promise<Response> {
    if (isPocketTTSVoice(request.voice_id)) {
      return modelClient._streamPocketTTS(request);
    }
    return modelClient._streamKokoro(request);
  },

  async _streamPocketTTS(request: TTSRequest): Promise<Response> {
    const fd = new FormData();
    fd.append("input", request.text);
    fd.append("voice", request.voice_id);
    fd.append("speed", String(request.speed ?? 1.0));

    const response = await fetch(`${POCKET_TTS_URL}/v1/audio/speech/stream`, {
      method: "POST",
      headers: modelHeaders(),
      body: fd,
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok) {
      throw new Error(`Pocket TTS stream error: ${response.status}`);
    }
    return response;
  },

  async _streamKokoro(request: TTSRequest): Promise<Response> {
    const body: Record<string, unknown> = {
      model: "kokoro",
      input: request.text,
      voice: request.voice_id,
      response_format: "wav",  // WAV = fastest (no encoding), wrapped as length-prefixed chunk
      speed: request.speed ?? 1.0,
      stream: false,  // No benefit — Kokoro generates fast, we collect all bytes anyway
    };
    if (request.lang_code) body.lang_code = request.lang_code;
    if (request.volume && request.volume !== 1.0) body.volume_multiplier = request.volume;

    const response = await fetch(`${KOKORO_URL}/v1/audio/speech`, {
      method: "POST",
      headers: modelHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok) {
      throw new Error(`Kokoro stream error: ${response.status}`);
    }
    return response;
  },

  async healthCheck(): Promise<{ kokoro: boolean; pocketTts: boolean }> {
    const [kokoro, pocketTts] = await Promise.all([
      fetch(`${KOKORO_URL}/health`,     { headers: modelHeaders(), signal: AbortSignal.timeout(5_000) }).then(r => r.ok).catch(() => false),
      fetch(`${POCKET_TTS_URL}/health`, { headers: modelHeaders(), signal: AbortSignal.timeout(5_000) }).then(r => r.ok).catch(() => false),
    ]);
    return { kokoro, pocketTts };
  },
};
