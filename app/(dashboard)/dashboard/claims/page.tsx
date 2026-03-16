"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { trpc } from "@/lib/trpc/client"
import { Search, ChevronLeft, ChevronRight, Filter, X } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow, format } from "date-fns"

const statusConfig = {
  pending_review: { label: "Pending Review", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" },
  under_review: { label: "Under Review", color: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
  assigned: { label: "Assigned", color: "bg-purple-500/20 text-purple-500 border-purple-500/30" },
  processing: { label: "Processing", color: "bg-orange-500/20 text-orange-500 border-orange-500/30" },
  approved: { label: "Approved", color: "bg-green-500/20 text-green-500 border-green-500/30" },
  rejected: { label: "Rejected", color: "bg-red-500/20 text-red-500 border-red-500/30" },
  info_requested: { label: "Info Requested", color: "bg-cyan-500/20 text-cyan-500 border-cyan-500/30" },
}

const priorityConfig = {
  low: { label: "Low", color: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
  medium: { label: "Medium", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  high: { label: "High", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  urgent: { label: "Urgent", color: "bg-red-500/20 text-red-400 border-red-500/30" },
}

const typeConfig = {
  auto: { label: "Auto", color: "bg-sky-500/20 text-sky-400" },
  property: { label: "Property", color: "bg-emerald-500/20 text-emerald-400" },
  health: { label: "Health", color: "bg-pink-500/20 text-pink-400" },
  life: { label: "Life", color: "bg-indigo-500/20 text-indigo-400" },
  liability: { label: "Liability", color: "bg-amber-500/20 text-amber-400" },
}

export default function ClaimsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [search, setSearch] = useState(searchParams.get("search") ?? "")
  const [status, setStatus] = useState<string | undefined>(searchParams.get("status") ?? undefined)
  const [priority, setPriority] = useState<string | undefined>(searchParams.get("priority") ?? undefined)
  const [type, setType] = useState<string | undefined>(searchParams.get("type") ?? undefined)
  const [page, setPage] = useState(0)
  const limit = 10

  const { data, isLoading } = trpc.claims.list.useQuery({
    status: status as any,
    priority: priority as any,
    type: type as any,
    search: search || undefined,
    limit,
    offset: page * limit,
  })

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams()
    if (status) params.set("status", status)
    if (priority) params.set("priority", priority)
    if (type) params.set("type", type)
    if (search) params.set("search", search)
    
    const newUrl = params.toString() ? `?${params.toString()}` : "/dashboard/claims"
    router.replace(newUrl, { scroll: false })
  }, [status, priority, type, search, router])

  const clearFilters = () => {
    setStatus(undefined)
    setPriority(undefined)
    setType(undefined)
    setSearch("")
    setPage(0)
  }

  const hasFilters = status || priority || type || search

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Claims Inbox</h1>
          <p className="text-muted-foreground">
            Review and process insurance claims
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by claim number, policy, or name..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(0)
                }}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={status} onValueChange={(v) => { setStatus(v === "all" ? undefined : v); setPage(0) }}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {Object.entries(statusConfig).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      {value.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={priority} onValueChange={(v) => { setPriority(v === "all" ? undefined : v); setPage(0) }}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  {Object.entries(priorityConfig).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      {value.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={type} onValueChange={(v) => { setType(v === "all" ? undefined : v); setPage(0) }}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {Object.entries(typeConfig).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      {value.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="mr-1 size-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <ClaimsTableSkeleton />
          ) : data?.claims.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Filter className="size-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No claims found</h3>
              <p className="text-sm text-muted-foreground">
                {hasFilters
                  ? "Try adjusting your filters to find what you're looking for."
                  : "There are no claims in the system yet."}
              </p>
              {hasFilters && (
                <Button variant="outline" className="mt-4" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Claim</TableHead>
                      <TableHead>Policyholder</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Submitted</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.claims.map((claim) => {
                      const statusInfo = statusConfig[claim.status as keyof typeof statusConfig]
                      const priorityInfo = priorityConfig[claim.priority as keyof typeof priorityConfig]
                      const typeInfo = typeConfig[claim.claimType as keyof typeof typeConfig]

                      return (
                        <TableRow
                          key={claim.id}
                          className="cursor-pointer"
                          onClick={() => router.push(`/dashboard/claims/${claim.id}`)}
                        >
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium">{claim.claimNumber}</span>
                              <span className="text-xs text-muted-foreground">
                                {claim.policyNumber}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span>{claim.policyholderName}</span>
                              <span className="text-xs text-muted-foreground">
                                {claim.policyholderEmail}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={typeInfo?.color}>
                              {typeInfo?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={statusInfo?.color}>
                              {statusInfo?.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={priorityInfo?.color}>
                              {priorityInfo?.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            ${parseFloat(claim.amountClaimed).toLocaleString("en-US")}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm">
                                {format(new Date(claim.createdAt!), "MMM d, yyyy")}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(claim.createdAt!), { addSuffix: true })}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-2 py-4">
                <p className="text-sm text-muted-foreground">
                  Showing {page * limit + 1}-{Math.min((page + 1) * limit, data?.total ?? 0)} of {data?.total ?? 0} claims
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 0}
                  >
                    <ChevronLeft className="mr-1 size-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={!data?.hasMore}
                  >
                    Next
                    <ChevronRight className="ml-1 size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function ClaimsTableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  )
}
