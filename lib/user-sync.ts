import { db } from "@/lib/db"
import { users, emailRoleWhitelist } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import type { User as ClerkUser } from "@clerk/nextjs/server"

export async function syncUserToDatabase(clerkUser: ClerkUser) {
  const userId = clerkUser.id
  const email = clerkUser.primaryEmailAddress?.emailAddress || ""
  const name = clerkUser.fullName || clerkUser.firstName || "User"
  const image = clerkUser.imageUrl || null

  // Check if user exists
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)

  // Determine role based on email whitelist
  let userRole = "assistant" // Default role
  const whitelistEntry = await db
    .select()
    .from(emailRoleWhitelist)
    .where(eq(emailRoleWhitelist.email, email))
    .limit(1)

  if (whitelistEntry.length > 0) {
    userRole = whitelistEntry[0].role
  }

  if (existingUser.length === 0) {
    // Create new user
    await db.insert(users).values({
      id: userId,
      email,
      name,
      image,
      emailVerified: clerkUser.primaryEmailAddress?.verification?.status === "verified" 
        ? new Date() 
        : null,
      role: userRole,
    })
    
    console.log(`[v0] Created new user in database: ${email} with role: ${userRole}`)
    return { isNewUser: true }
  } else {
    // Update existing user info if changed, and sync role from whitelist
    await db
      .update(users)
      .set({
        name,
        image,
        email,
        role: userRole,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
    
    return { isNewUser: false }
  }
}

export async function getUserFromDatabase(userId: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)

  return result[0] || null
}
