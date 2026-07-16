import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server"

const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY,
)
const localAuthEnabled =
  process.env.NODE_ENV !== "production" &&
  process.env.ALLOW_LOCAL_AUTH === "true"

const PUBLIC_PATHS = [
  "/",
  "/pricing",
  "/login",
  "/signup",
  "/verify-email",
  "/api/health",
  "/api/voices",
  "/api/v1/",
  "/api/webhooks/",
  "/api/stripe/webhook",
]

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) =>
    path.endsWith("/") ? pathname.startsWith(path) : pathname === path,
  )
}

async function handleClerk(req: NextRequest): Promise<NextResponse> {
  const { clerkMiddleware, createRouteMatcher } = await import("@clerk/nextjs/server")
  const isPublicRoute = createRouteMatcher([
    "/",
    "/pricing(.*)",
    "/login(.*)",
    "/signup(.*)",
    "/verify-email(.*)",
    "/api/webhooks/(.*)",
    "/api/stripe/webhook",
    "/api/health",
    "/api/voices",
    "/api/v1/(.*)",
  ])

  const isAuthPage = createRouteMatcher(["/login(.*)", "/signup(.*)"])
  const handler = clerkMiddleware(async (session, request) => {
    const { userId } = await session()
    if (isAuthPage(request) && userId) {
      return NextResponse.redirect(new URL("/studio", request.url))
    }
    if (!isPublicRoute(request)) await session.protect()
  })

  const event = {
    waitUntil: () => {},
    passThroughOnException: () => {},
  } as unknown as NextFetchEvent
  return handler(req, event) as Promise<NextResponse>
}

export default async function middleware(req: NextRequest) {
  if (hasClerkKeys) return handleClerk(req)

  if (localAuthEnabled) {
    if (["/login", "/signup", "/verify-email"].some((path) => req.nextUrl.pathname.startsWith(path))) {
      return NextResponse.redirect(new URL("/studio", req.url))
    }
    return NextResponse.next()
  }

  if (isPublicPath(req.nextUrl.pathname)) return NextResponse.next()

  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication service is not configured" },
      { status: 503 },
    )
  }

  return NextResponse.redirect(new URL("/login", req.url))
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
