import { auth as clerkAuth, currentUser as clerkCurrentUser } from "@clerk/nextjs/server";

export const hasClerkKeys =
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  !!process.env.CLERK_SECRET_KEY;

export async function auth() {
  if (!hasClerkKeys) {
    return { userId: "user_local_dev" };
  }
  try {
    const session = await clerkAuth();
    // If Clerk keys exist but session is somehow not loaded properly
    if (!session) {
      return { userId: null };
    }
    return session;
  } catch (e) {
    console.error("Clerk auth failed, falling back to local dev user:", e);
    return { userId: "user_local_dev" };
  }
}

export async function currentUser() {
  if (!hasClerkKeys) {
    return {
      id: "user_local_dev",
      firstName: "Local",
      lastName: "Developer",
      imageUrl: "",
      emailAddresses: [{ emailAddress: "local@resonix.dev" }],
    };
  }
  try {
    return await clerkCurrentUser();
  } catch (e) {
    console.error("Clerk currentUser failed, falling back to local dev:", e);
    return {
      id: "user_local_dev",
      firstName: "Local",
      lastName: "Developer",
      imageUrl: "",
      emailAddresses: [{ emailAddress: "local@resonix.dev" }],
    };
  }
}
