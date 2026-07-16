import {
  auth as clerkAuth,
  currentUser as clerkCurrentUser,
} from "@clerk/nextjs/server"

export const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY,
)

export const localAuthEnabled =
  process.env.NODE_ENV !== "production" &&
  process.env.ALLOW_LOCAL_AUTH === "true"

const localUser = {
  id: "user_local_dev",
  firstName: "Local",
  lastName: "Developer",
  imageUrl: "",
  emailAddresses: [{ emailAddress: "local@resonix.dev" }],
}

export async function auth() {
  if (!hasClerkKeys) {
    return { userId: localAuthEnabled ? localUser.id : null }
  }

  try {
    return await clerkAuth()
  } catch (error) {
    console.error("Clerk authentication failed", error)
    return { userId: null }
  }
}

export async function currentUser() {
  if (!hasClerkKeys) return localAuthEnabled ? localUser : null

  try {
    return await clerkCurrentUser()
  } catch (error) {
    console.error("Clerk user lookup failed", error)
    return null
  }
}
