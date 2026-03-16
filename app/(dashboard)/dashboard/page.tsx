"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { trpc } from "@/lib/trpc/client"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Clock,
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Users,
} from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

const statusConfig = {
  pending_review: { label: "Pending Review", color: "bg-yellow-500/20 text-yellow-500", icon: Clock },
  under_review: { label: "Under Review", color: "bg-blue-500/20 text-blue-500", icon: FileCheck },
  assigned: { label: "Assigned", color: "bg-purple-500/20 text-purple-500", icon: Users },
  processing: { label: "Processing", color: "bg-orange-500/20 text-orange-500", icon: AlertTriangle },
  approved: { label: "Approved", color: "bg-green-500/20 text-green-500", icon: CheckCircle2 },
  rejected: { label: "Rejected", color: "bg-red-500/20 text-red-500", icon: XCircle },
  info_requested: { label: "Info Requested", color: "bg-cyan-500/20 text-cyan-500", icon: FileCheck },
}

const priorityConfig = {
  low: { label: "Low", color: "bg-slate-500/20 text-slate-400" },
  medium: { label: "Medium", color: "bg-blue-500/20 text-blue-400" },
  high: { label: "High", color: "bg-orange-500/20 text-orange-400" },
  urgent: { label: "Urgent", color: "bg-red-500/20 text-red-400" },
}

export default function DashboardPage() {
  const { data: stats, isLoading } = trpc.claims.getStats.useQuery()

  const getStatusCount = (status: string) => {
    return stats?.byStatus.find((s) => s.status === status)?.count ?? 0
  }

  const getTotalActiveAmount = () => {
    const activeStatuses = ["pending_review", "under_review", "assigned", "processing"]
    return stats?.byStatus
      .filter((s) => activeStatuses.includes(s.status!))
      .reduce((acc, s) => acc + parseFloat(s.totalAmount || "0"), 0) ?? 0
  }

  const getTotalActiveClaims = () => {
    const activeStatuses = ["pending_review", "under_review", "assigned", "processing", "info_requested"]
    return stats?.byStatus
      .filter((s) => activeStatuses.includes(s.status!))
      .reduce((acc, s) => acc + s.count, 0) ?? 0
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your insurance claims management system
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Claims</CardTitle>
            <FileCheck className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalActiveClaims()}</div>
            <p className="text-xs text-muted-foreground">
              Claims requiring attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="size-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStatusCount("pending_review")}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting initial review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount at Risk</CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${getTotalActiveAmount().toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </div>
            <p className="text-xs text-muted-foreground">
              Total active claim amount
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <TrendingUp className="size-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStatusCount("approved")}</div>
            <p className="text-xs text-muted-foreground">
              Successfully processed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Claims by Status */}
        <Card>
          <CardHeader>
            <CardTitle>Claims by Status</CardTitle>
            <CardDescription>Distribution of claims across workflow stages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(statusConfig).map(([status, config]) => {
                const count = getStatusCount(status)
                const Icon = config.icon
                return (
                  <Link
                    key={status}
                    href={`/dashboard/claims?status=${status}`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`rounded-md p-2 ${config.color}`}>
                        <Icon className="size-4" />
                      </div>
                      <span className="font-medium">{config.label}</span>
                    </div>
                    <Badge variant="secondary">{count}</Badge>
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Priority Distribution</CardTitle>
            <CardDescription>Active claims by priority level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(priorityConfig).map(([priority, config]) => {
                const count = stats?.byPriority.find((p) => p.priority === priority)?.count ?? 0
                return (
                  <Link
                    key={priority}
                    href={`/dashboard/claims?priority=${priority}`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
                  >
                    <div className="flex items-center gap-3">
                      <Badge className={config.color}>{config.label}</Badge>
                    </div>
                    <span className="font-medium">{count} claims</span>
                  </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Claims */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Claims</CardTitle>
          <CardDescription>Latest claims submitted to the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentClaims.map((claim) => {
              const statusInfo = statusConfig[claim.status as keyof typeof statusConfig]
              const priorityInfo = priorityConfig[claim.priority as keyof typeof priorityConfig]
              return (
                <Link
                  key={claim.id}
                  href={`/dashboard/claims/${claim.id}`}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{claim.claimNumber}</span>
                      <Badge className={statusInfo?.color} variant="secondary">
                        {statusInfo?.label}
                      </Badge>
                      <Badge className={priorityInfo?.color} variant="secondary">
                        {priorityInfo?.label}
                      </Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {claim.policyholderName} - {claim.claimType.charAt(0).toUpperCase() + claim.claimType.slice(1)}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-semibold">
                      ${parseFloat(claim.amountClaimed).toLocaleString("en-US")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(claim.createdAt!), { addSuffix: true })}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="mt-2 h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Skeleton key={j} className="h-14 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
