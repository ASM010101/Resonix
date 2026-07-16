# Resonix

Resonix is a self-hostable voice AI workspace and API built with Next.js, PostgreSQL, Clerk, Stripe, Kokoro, Pocket TTS, and Chatterbox Turbo.

## Architecture

- `app/` — marketing site, authenticated dashboard, and HTTP APIs
- `lib/` — authentication, database, billing, rate limiting, model clients, and usage accounting
- `prisma/` — schema and deployable PostgreSQL migrations
- `model-server/` — Kokoro inference service on port 8880
- `chatterbox-server/` — voice-profile and cloning service on port 8881
- `pocket-tts-server/` — CPU streaming service on port 8882
- `sdk/python/` — lightweight Python client for `/api/v1/speech`

## Local setup

1. Install Node.js 22, Python, and PostgreSQL.
2. Copy `.env.example` to `.env.local` and replace every placeholder.
3. Run `npm ci`.
4. Run `npm run db:deploy` for a new database, or `npm run db:migrate` while developing schema changes.
5. Start the required model services with the same `MODEL_SERVER_API_KEY` configured in the web app.
6. Run `npm run dev`.

Local authentication and the JSON database are disabled by default. For isolated local exploration only, set `ALLOW_LOCAL_AUTH=true` and/or `USE_MOCK_DB=true`. Both settings are rejected in production.

## Validation

```bash
npm run check
npm run db:validate
npm run build
```

CI runs linting, TypeScript, Vitest, Prisma validation, and Python syntax checks on every push and pull request.

## Production requirements

- HTTPS canonical app URL and real Clerk/Stripe credentials
- PostgreSQL with `prisma migrate deploy` in the release process
- Upstash Redis credentials for distributed rate limiting
- A long random shared credential for private model-service traffic
- Model ports restricted to private networking
- Persistent encrypted storage and a retention policy for consented voice profiles
- Monitoring, backups, and secret rotation configured by the deployment platform

Never commit `.env` files, generated audio, voice profiles, model weights, or logs. API keys are shown once and persisted only as SHA-256 hashes.

## Security

Please report vulnerabilities privately to the repository owner. Do not include credentials, voice samples, or personal data in public issues.
