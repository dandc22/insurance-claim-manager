"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDistanceToNow, format } from "date-fns"
import {
  Clock,
  FileText,
  UserPlus,
  MessageSquare,
  Paperclip,
  DollarSign,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react"

interface AuditLog {
  id: string
  action: string | null
  oldValue: unknown
  newValue: unknown
  notes: string | null
  createdAt: Date | null
  user: {
    id: string
    name: string | null
    image: string | null
  } | null
}

interface AuditTimelineProps {
  logs: AuditLog[]
}

const actionConfig = {
  created: { label: "Created", icon: FileText, color: "text-blue-500 bg-blue-500/10" },
  status_changed: { label: "Status Changed", icon: AlertCircle, color: "text-orange-500 bg-orange-500/10" },
  assigned: { label: "Assigned", icon: UserPlus, color: "text-purple-500 bg-purple-500/10" },
  note_added: { label: "Note Added", icon: MessageSquare, color: "text-cyan-500 bg-cyan-500/10" },
  attachment_uploaded: { label: "Attachment Uploaded", icon: Paperclip, color: "text-green-500 bg-green-500/10" },
  amount_updated: { label: "Amount Updated", icon: DollarSign, color: "text-yellow-500 bg-yellow-500/10" },
}

const statusLabels: Record<string, string> = {
  pending_review: "Pending Review",
  under_review: "Under Review",
  assigned: "Assigned",
  processing: "Processing",
  approved: "Approved",
  rejected: "Rejected",
  info_requested: "Info Requested",
}

export function AuditTimeline({ logs }: AuditTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Clock className="size-12 text-muted-foreground/50" />
        <p className="mt-4 text-sm text-muted-foreground">No activity recorded yet</p>
      </div>
    )
  }

  return (
    <div className="relative space-y-6">
      {/* Timeline line */}
      <div className="absolute left-5 top-0 h-full w-px bg-border" />

      {logs.map((log, index) => {
        const config = actionConfig[log.action as keyof typeof actionConfig] || actionConfig.created
        const Icon = config.icon

        const getActionDescription = () => {
          switch (log.action) {
            case "status_changed": {
              const oldStatus = (log.oldValue as { status?: string })?.status
              const newStatus = (log.newValue as { status?: string })?.status
              return (
                <span>
                  changed status from{" "}
                  <span className="font-medium">{statusLabels[oldStatus || ""] || oldStatus}</span>
                  {" "}to{" "}
                  <span className="font-medium">{statusLabels[newStatus || ""] || newStatus}</span>
                </span>
              )
            }
            case "assigned": {
              return <span>assigned the claim</span>
            }
            case "note_added":
              return <span>added a note</span>
            case "attachment_uploaded":
              return <span>uploaded an attachment</span>
            case "amount_updated": {
              const newAmount = (log.newValue as { amountApproved?: string })?.amountApproved
              return (
                <span>
                  approved amount:{" "}
                  <span className="font-medium text-green-500">
                    ${parseFloat(newAmount || "0").toLocaleString()}
                  </span>
                </span>
              )
            }
            default:
              return <span>performed an action</span>
          }
        }

        return (
          <div key={log.id} className="relative flex gap-4 pl-12">
            {/* Icon */}
            <div className={`absolute left-0 flex size-10 items-center justify-center rounded-full ${config.color}`}>
              <Icon className="size-4" />
            </div>

            {/* Content */}
            <div className="flex-1 space-y-2">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                <div className="flex items-center gap-2">
                  {log.user && (
                    <>
                      <Avatar className="size-5">
                        <AvatarImage src={log.user.image ?? undefined} />
                        <AvatarFallback className="text-[10px]">
                          {log.user.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-sm">{log.user.name}</span>
                    </>
                  )}
                  <span className="text-sm text-muted-foreground">{getActionDescription()}</span>
                </div>
              </div>

              {log.notes && (
                <div className="rounded-md bg-muted/50 p-3 text-sm">
                  {log.notes}
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                {format(new Date(log.createdAt!), "MMM d, yyyy 'at' h:mm a")}
                {" · "}
                {formatDistanceToNow(new Date(log.createdAt!), { addSuffix: true })}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
