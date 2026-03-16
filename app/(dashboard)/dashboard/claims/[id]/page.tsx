"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import { trpc } from "@/lib/trpc/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  FileText,
  User,
  Mail,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Paperclip,
  History,
} from "lucide-react"
import Link from "next/link"
import { format, formatDistanceToNow } from "date-fns"
import { ClaimActions } from "@/components/claims/claim-actions"
import { AuditTimeline } from "@/components/claims/audit-timeline"
import { Attachments } from "@/components/claims/attachments"

const statusConfig = {
  pending_review: { label: "Pending Review", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30", icon: Clock },
  under_review: { label: "Under Review", color: "bg-blue-500/20 text-blue-500 border-blue-500/30", icon: FileText },
  assigned: { label: "Assigned", color: "bg-purple-500/20 text-purple-500 border-purple-500/30", icon: User },
  processing: { label: "Processing", color: "bg-orange-500/20 text-orange-500 border-orange-500/30", icon: AlertCircle },
  approved: { label: "Approved", color: "bg-green-500/20 text-green-500 border-green-500/30", icon: CheckCircle2 },
  rejected: { label: "Rejected", color: "bg-red-500/20 text-red-500 border-red-500/30", icon: XCircle },
  info_requested: { label: "Info Requested", color: "bg-cyan-500/20 text-cyan-500 border-cyan-500/30", icon: MessageSquare },
}

const priorityConfig = {
  low: { label: "Low", color: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
  medium: { label: "Medium", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  high: { label: "High", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  urgent: { label: "Urgent", color: "bg-red-500/20 text-red-400 border-red-500/30" },
}

const typeConfig = {
  auto: { label: "Auto Insurance", icon: "🚗" },
  property: { label: "Property Insurance", icon: "🏠" },
  health: { label: "Health Insurance", icon: "🏥" },
  life: { label: "Life Insurance", icon: "💼" },
  liability: { label: "Liability Insurance", icon: "⚖️" },
}

export default function ClaimDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const { data: claim, isLoading, error } = trpc.claims.getById.useQuery({ id })

  if (isLoading) {
    return <ClaimDetailSkeleton />
  }

  if (error || !claim) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h2 className="text-lg font-semibold">Claim not found</h2>
        <p className="text-muted-foreground">
          The claim you're looking for doesn't exist or has been deleted.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    )
  }

  const statusInfo = statusConfig[claim.status as keyof typeof statusConfig]
  const priorityInfo = priorityConfig[claim.priority as keyof typeof priorityConfig]
  const typeInfo = typeConfig[claim.claimType as keyof typeof typeConfig]
  const StatusIcon = statusInfo?.icon || Clock

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/claims">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{claim.claimNumber}</h1>
              <Badge variant="outline" className={statusInfo?.color}>
                <StatusIcon className="mr-1 size-3" />
                {statusInfo?.label}
              </Badge>
              <Badge variant="outline" className={priorityInfo?.color}>
                {priorityInfo?.label}
              </Badge>
            </div>
            <p className="mt-1 text-muted-foreground">
              {typeInfo?.icon} {typeInfo?.label} • Submitted {formatDistanceToNow(new Date(claim.createdAt!), { addSuffix: true })}
            </p>
          </div>
        </div>
        <ClaimActions claim={claim} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Claim Details */}
          <Card>
            <CardHeader>
              <CardTitle>Claim Details</CardTitle>
              <CardDescription>Information about the claim and incident</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Policy Number</p>
                    <p className="font-medium">{claim.policyNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <Calendar className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Incident Date</p>
                    <p className="font-medium">{format(new Date(claim.incidentDate), "MMMM d, yyyy")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <DollarSign className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Amount Claimed</p>
                    <p className="font-medium text-lg">${parseFloat(claim.amountClaimed).toLocaleString("en-US")}</p>
                  </div>
                </div>
                {claim.amountApproved && (
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-green-500/10">
                      <CheckCircle2 className="size-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Amount Approved</p>
                      <p className="font-medium text-lg text-green-500">
                        ${parseFloat(claim.amountApproved).toLocaleString("en-US")}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <h4 className="mb-2 font-medium">Description</h4>
                <p className="text-muted-foreground leading-relaxed">{claim.description}</p>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for Attachments and Audit Log */}
          <Tabs defaultValue="timeline" className="w-full">
            <TabsList>
              <TabsTrigger value="timeline" className="gap-2">
                <History className="size-4" />
                Activity
              </TabsTrigger>
              <TabsTrigger value="attachments" className="gap-2">
                <Paperclip className="size-4" />
                Attachments ({claim.attachments?.length ?? 0})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="timeline" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Activity Timeline</CardTitle>
                  <CardDescription>History of all actions taken on this claim</CardDescription>
                </CardHeader>
                <CardContent>
                  <AuditTimeline logs={claim.auditLogs || []} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="attachments" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Attachments</CardTitle>
                  <CardDescription>Documents and files related to this claim</CardDescription>
                </CardHeader>
                <CardContent>
                  <Attachments attachments={claim.attachments || []} claimId={claim.id} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Policyholder Info */}
          <Card>
            <CardHeader>
              <CardTitle>Policyholder</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-12">
                  <AvatarFallback>
                    {claim.policyholderName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{claim.policyholderName}</p>
                  <p className="text-sm text-muted-foreground">Policyholder</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <Mail className="size-4 text-muted-foreground" />
                <a
                  href={`mailto:${claim.policyholderEmail}`}
                  className="text-sm text-primary hover:underline"
                >
                  {claim.policyholderEmail}
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Assignee Info */}
          <Card>
            <CardHeader>
              <CardTitle>Assigned To</CardTitle>
            </CardHeader>
            <CardContent>
              {claim.assignee ? (
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    <AvatarImage src={claim.assignee.image ?? undefined} />
                    <AvatarFallback>
                      {claim.assignee.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{claim.assignee.name}</p>
                    <p className="text-sm text-muted-foreground">{claim.assignee.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not yet assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Created</span>
                <span>{format(new Date(claim.createdAt!), "MMM d, yyyy")}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Last Updated</span>
                <span>{format(new Date(claim.updatedAt!), "MMM d, yyyy")}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Incident Date</span>
                <span>{format(new Date(claim.incidentDate), "MMM d, yyyy")}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function ClaimDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-4">
        <Skeleton className="size-10" />
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
