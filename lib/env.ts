import { z } from "zod"

/**
 * Validates required environment variables at build/startup time.
 * Fails fast with clear error messages instead of crashing later.
 */

const serverSchema = z.object({
  // Database (required)
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Clerk auth (required for production)
  CLERK_SECRET_KEY: z.preprocess((val) => val === "" ? undefined : val, z.string().min(1).optional()),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.preprocess((val) => val === "" ? undefined : val, z.string().min(1).optional()),

  // Model servers
  MODEL_SERVER_URL: z.string().url().default("http://localhost:8880"),
  POCKET_TTS_URL: z.string().url().default("http://localhost:8882"),
  CHATTERBOX_SERVER_URL: z.string().url().default("http://localhost:8881"),
  MODEL_SERVER_API_KEY: z.string().optional(),

  // Stripe (optional in dev)
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
})

export type ServerEnv = z.infer<typeof serverSchema>

let _validated = false

export function validateEnv(): ServerEnv {
  if (_validated) return process.env as unknown as ServerEnv

  const result = serverSchema.safeParse(process.env)
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors
    const missing = Object.entries(errors)
      .map(([key, msgs]) => `  ${key}: ${msgs?.join(", ")}`)
      .join("\n")
    console.error(`\n❌ Environment validation failed:\n${missing}\n`)

    // In production, fail hard. In dev, warn and continue.
    if (process.env.NODE_ENV === "production") {
      throw new Error("Missing required environment variables")
    }
  }

  _validated = true
  return (result.success ? result.data : process.env) as unknown as ServerEnv
}

// Validate on import in production
if (process.env.NODE_ENV === "production") {
  validateEnv()
}
