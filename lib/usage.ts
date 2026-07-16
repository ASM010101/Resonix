import type { GenerationStatus, Prisma } from "@prisma/client"
import { db } from "@/lib/db"

export class QuotaExceededError extends Error {
  constructor() {
    super("Monthly character limit exceeded")
    this.name = "QuotaExceededError"
  }
}

export interface UsageReservation {
  generationId: string
  userId: string
  chars: number
  month: number
  year: number
}

interface ReserveInput {
  userId: string
  charsLimit: number
  text: string
  voiceId: string
  modelId: string
}

export async function reserveUsage(input: ReserveInput): Promise<UsageReservation> {
  const now = new Date()
  const month = now.getUTCMonth() + 1
  const year = now.getUTCFullYear()

  return db.$transaction(async (tx) => {
    const usage = await tx.usageRecord.upsert({
      where: { userId_month_year: { userId: input.userId, month, year } },
      update: { chars: { increment: input.text.length } },
      create: { userId: input.userId, month, year, chars: input.text.length },
    })

    if (usage.chars > input.charsLimit) throw new QuotaExceededError()

    const generation = await tx.generation.create({
      data: {
        userId: input.userId,
        text: input.text,
        voiceId: input.voiceId,
        modelId: input.modelId,
        charCount: input.text.length,
        status: "PROCESSING",
      },
    })

    return {
      generationId: generation.id,
      userId: input.userId,
      chars: input.text.length,
      month,
      year,
    }
  })
}

export async function completeUsage(
  reservation: UsageReservation,
  data: {
    durationSeconds?: number | null
    audioUrl?: string | null
    modelId?: string
  } = {},
) {
  await db.generation.update({
    where: { id: reservation.generationId },
    data: {
      status: "DONE",
      durationSeconds: data.durationSeconds,
      audioUrl: data.audioUrl,
      modelId: data.modelId,
      errorMessage: null,
    },
  })
}

export async function releaseUsage(
  reservation: UsageReservation,
  error: unknown,
  status: GenerationStatus = "FAILED",
) {
  const message = error instanceof Error ? error.message : "Generation failed"
  await db.$transaction([
    db.generation.update({
      where: { id: reservation.generationId },
      data: { status, errorMessage: message.slice(0, 500) },
    }),
    db.usageRecord.update({
      where: {
        userId_month_year: {
          userId: reservation.userId,
          month: reservation.month,
          year: reservation.year,
        },
      },
      data: { chars: { increment: -reservation.chars } },
    }),
  ])
}

export function isQuotaExceeded(error: unknown): error is QuotaExceededError {
  return error instanceof QuotaExceededError
}

export type TransactionClient = Prisma.TransactionClient
