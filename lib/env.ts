import { z } from "zod"

const optionalString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
)

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  ALLOW_LOCAL_AUTH: z.enum(["true", "false"]).optional(),
  USE_MOCK_DB: z.enum(["true", "false"]).optional(),

  CLERK_SECRET_KEY: optionalString,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: optionalString,
  CLERK_WEBHOOK_SECRET: optionalString,

  MODEL_SERVER_URL: z.string().url().default("http://localhost:8880"),
  POCKET_TTS_URL: z.string().url().default("http://localhost:8882"),
  CHATTERBOX_SERVER_URL: z.string().url().default("http://localhost:8881"),
  MODEL_SERVER_API_KEY: optionalString,

  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: optionalString,

  STRIPE_SECRET_KEY: optionalString,
  STRIPE_WEBHOOK_SECRET: optionalString,
  STRIPE_PRO_MONTHLY_PRICE_ID: optionalString,
  STRIPE_PRO_YEARLY_PRICE_ID: optionalString,
  STRIPE_ENTERPRISE_MONTHLY_PRICE_ID: optionalString,
  STRIPE_ENTERPRISE_YEARLY_PRICE_ID: optionalString,
  NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID: optionalString,
  NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID: optionalString,

  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
}).superRefine((env, context) => {
  if (env.NODE_ENV !== "production") return

  const required = [
    "CLERK_SECRET_KEY",
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "CLERK_WEBHOOK_SECRET",
    "MODEL_SERVER_API_KEY",
    "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    "STRIPE_PRO_MONTHLY_PRICE_ID",
    "STRIPE_PRO_YEARLY_PRICE_ID",
    "STRIPE_ENTERPRISE_MONTHLY_PRICE_ID",
    "STRIPE_ENTERPRISE_YEARLY_PRICE_ID",
    "NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID",
    "NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID",
  ] as const

  for (const key of required) {
    const value = env[key]
    if (
      !value ||
      value.includes("...") ||
      value.includes("replace") ||
      value.includes("local-dev")
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: [key],
        message: `${key} must contain a production value`,
      })
    }
  }

  if (env.ALLOW_LOCAL_AUTH === "true") {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["ALLOW_LOCAL_AUTH"],
      message: "Local authentication cannot be enabled in production",
    })
  }
  if (env.USE_MOCK_DB === "true") {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["USE_MOCK_DB"],
      message: "The mock database cannot be enabled in production",
    })
  }

  const appUrl = new URL(env.NEXT_PUBLIC_APP_URL)
  if (appUrl.protocol !== "https:") {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["NEXT_PUBLIC_APP_URL"],
      message: "NEXT_PUBLIC_APP_URL must use HTTPS in production",
    })
  }
})

export type ServerEnv = z.infer<typeof serverSchema>

let validated: ServerEnv | undefined

export function validateEnv(): ServerEnv {
  if (validated) return validated

  const result = serverSchema.safeParse(process.env)
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  ${issue.path.join(".") || "environment"}: ${issue.message}`)
      .join("\n")
    const message = `Environment validation failed:\n${details}`

    if (process.env.NODE_ENV === "production") throw new Error(message)
    console.warn(message)
    return process.env as unknown as ServerEnv
  }

  validated = result.data
  return validated
}

if (process.env.NODE_ENV === "production") validateEnv()
