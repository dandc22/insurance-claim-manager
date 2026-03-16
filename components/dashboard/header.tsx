"use client"

import { UserButton } from "@clerk/nextjs"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bell } from "lucide-react"
import { usePathname } from "next/navigation"
import { trpc } from "@/lib/trpc/client"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"

interface HeaderProps {
  user: {
    id?: string
    name?: string | null
    email?: string | null
    image?: string | null
  }
}

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/claims": "Claims Inbox",
  "/dashboard/settings": "Settings",
}

export function DashboardHeader({ user }: HeaderProps) {
  const pathname = usePathname()
  const { data: notificationsData } = trpc.notifications.list.useQuery(
    { limit: 5 },
    { enabled: !!user.id }
  )
  const markAsRead = trpc.notifications.markAsRead.useMutation()
  const utils = trpc.useUtils()

  const currentPage = pathname.startsWith("/dashboard/claims/")
    ? "Claim Details"
    : pageTitles[pathname] ?? "Dashboard"

  const handleNotificationClick = async (id: string) => {
    await markAsRead.mutateAsync({ id })
    utils.notifications.list.invalidate()
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          {pathname !== "/dashboard" && (
            <>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{currentPage}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-2">
        <PWAInstallPrompt />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="size-4" />
              {notificationsData && notificationsData.unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {notificationsData.unreadCount > 9 ? "9+" : notificationsData.unreadCount}
                </span>
              )}
              <span className="sr-only">Notifications</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notificationsData?.notifications.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No notifications
              </div>
            ) : (
              notificationsData?.notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className="flex flex-col items-start gap-1 p-3"
                  onClick={() => handleNotificationClick(notification.id)}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-medium">{notification.title}</span>
                    {!notification.read && (
                      <span className="size-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground line-clamp-2">
                    {notification.message}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(notification.createdAt!), {
                      addSuffix: true,
                    })}
                  </span>
                  {notification.claim && (
                    <Link
                      href={`/dashboard/claims/${notification.claim.id}`}
                      className="text-xs text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View Claim {notification.claim.claimNumber}
                    </Link>
                  )}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <UserButton 
          afterSignOutUrl="/login"
          appearance={{
            elements: {
              avatarBox: "h-8 w-8"
            }
          }}
        />
      </div>
    </header>
  )
}
