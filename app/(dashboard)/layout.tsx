import { auth, currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { TRPCProvider } from "@/lib/trpc/provider"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { DashboardHeader } from "@/components/dashboard/header"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { syncUserToDatabase, getUserFromDatabase } from "@/lib/user-sync"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = await auth()
  
  if (!userId) {
    redirect("/login")
  }

  const clerkUser = await currentUser()
  
  if (!clerkUser) {
    redirect("/login")
  }

  // Sync Clerk user to our database
  await syncUserToDatabase(clerkUser)
  
  // Get user from database (includes role and other app-specific data)
  const dbUser = await getUserFromDatabase(userId)
  
  // Map to app user format with database role
  const appUser = {
    id: userId,
    name: clerkUser.fullName || clerkUser.firstName || "User",
    email: clerkUser.primaryEmailAddress?.emailAddress || "",
    image: clerkUser.imageUrl || null,
    role: dbUser?.role || "assistant",
  }

  return (
    <TRPCProvider>
      <SidebarProvider>
        <DashboardSidebar user={appUser} />
        <SidebarInset>
          <DashboardHeader user={appUser} />
          <div className="flex-1 overflow-auto p-4 md:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TRPCProvider>
  )
}
