import { NextResponse } from "next/server"
import { modelClient } from "@/lib/model-client"

export async function GET() {
  const modelOnline = await modelClient.healthCheck()
  return NextResponse.json({
    status: "ok",
    modelServer: modelOnline.kokoro || modelOnline.pocketTts ? "online" : "offline",
    timestamp: new Date().toISOString(),
  }, {
    headers: { "Cache-Control": "public, max-age=15, stale-while-revalidate=30" },
  })
}
