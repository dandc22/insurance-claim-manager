"use client"

import { useState } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { 
  Bell, 
  BellOff, 
  Check, 
  CheckCheck, 
  FileText, 
  AlertTriangle,
  UserPlus,
  RefreshCw,
  Info
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { trpc } from "@/lib/trpc/client"

type NotificationType = 'new_claim' | 'status_change' | 'assignment' | 'urgent' | 'info_requested'

const notificationIcons: Record<NotificationType, typeof Bell> = {
  new_claim: FileText,
  status_change: RefreshCw,
  assignment: UserPlus,
  urgent: AlertTriangle,
  info_requested: Info,
}

const notificationColors: Record<NotificationType, string> = {
  new_claim: 'bg-blue-500/10 text-blue-500',
  status_change: 'bg-amber-500/10 text-amber-500',
  assignment: 'bg-green-500/10 text-green-500',
  urgent: 'bg-red-500/10 text-red-500',
  info_requested: 'bg-purple-500/10 text-purple-500',
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  
  const { data: notifications, isLoading } = trpc.notifications.getAll.useQuery()
  const utils = trpc.useUtils()
  
  const markAsRead = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.getAll.invalidate()
      utils.notifications.getUnreadCount.invalidate()
    },
  })
  
  const markAllAsRead = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.getAll.invalidate()
      utils.notifications.getUnreadCount.invalidate()
    },
  })

  const filteredNotifications = notifications?.filter(n => 
    filter === 'all' ? true : !n.read
  ) ?? []

  const unreadCount = notifications?.filter(n => !n.read).length ?? 0

  const handleMarkAsRead = (id: string) => {
    markAsRead.mutate({ id })
  }

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate()
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">
            Stay updated on claim activities
          </p>
        </div>
        {unreadCount > 0 && (
          <Button 
            variant="outline" 
            onClick={handleMarkAllAsRead}
            disabled={markAllAsRead.isPending}
          >
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark all as read
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'unread')}>
        <TabsList>
          <TabsTrigger value="all">
            All
            {notifications && notifications.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {notifications.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-4">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="p-4 bg-muted rounded-full mb-4">
                  <BellOff className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-1">No notifications</h3>
                <p className="text-sm text-muted-foreground">
                  {filter === 'unread' 
                    ? "You're all caught up!" 
                    : "You don't have any notifications yet."
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredNotifications.map((notification) => {
                const Icon = notificationIcons[notification.type as NotificationType] || Bell
                const colorClass = notificationColors[notification.type as NotificationType] || 'bg-muted text-muted-foreground'
                
                return (
                  <Card 
                    key={notification.id}
                    className={`transition-colors ${!notification.read ? 'border-primary/50 bg-primary/5' : ''}`}
                  >
                    <CardContent className="flex items-start gap-4 p-4">
                      <div className={`p-2 rounded-full ${colorClass}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-medium">{notification.title}</h4>
                            <p className="text-sm text-muted-foreground mt-0.5">
                              {notification.message}
                            </p>
                          </div>
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAsRead(notification.id)}
                              disabled={markAsRead.isPending}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                          </span>
                          {notification.claimId && (
                            <Link 
                              href={`/dashboard/claims/${notification.claimId}`}
                              className="text-xs text-primary hover:underline"
                            >
                              View claim
                            </Link>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
