import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";

const hasClerkKeys =
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  !!process.env.CLERK_SECRET_KEY;

// Dynamically import Clerk middleware only when keys are present
async function handleClerk(req: NextRequest): Promise<NextResponse> {
  const { clerkMiddleware, createRouteMatcher } = await import(
    "@clerk/nextjs/server"
  );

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
  ]);

  const isAuthPage = createRouteMatcher(["/login(.*)", "/signup(.*)"]);

  const handler = clerkMiddleware(async (auth, request) => {
    const { userId } = await auth();

    // Already signed in — redirect away from auth pages to studio
    if (isAuthPage(request) && userId) {
      return NextResponse.redirect(new URL("/studio", request.url));
    }

    if (!isPublicRoute(request)) {
      await auth.protect();
    }
  });

  const event = { waitUntil: () => {}, passThroughOnException: () => {} } as unknown as NextFetchEvent;
  return handler(req, event) as Promise<NextResponse>;
}

export default async function middleware(req: NextRequest) {
  if (hasClerkKeys) {
    return handleClerk(req);
  }

  // No Clerk keys — redirect auth pages to /studio
  const url = req.nextUrl.clone();
  const path = url.pathname;
  if (path.startsWith("/login") || path.startsWith("/signup") || path.startsWith("/verify-email")) {
    url.pathname = "/studio";
    return NextResponse.redirect(url);
  }

  // No Clerk keys — pass through without auth
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
