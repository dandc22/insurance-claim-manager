"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { trpc } from "@/lib/trpc/client"
import { toast } from "sonner"
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  UserPlus,
  MoreHorizontal,
  FileText,
  MessageSquare,
  Play,
} from "lucide-react"

interface ClaimActionsProps {
  claim: {
    id: string
    claimNumber: string
    status: string | null
    amountClaimed: string
    assignedTo: string | null
  }
}

export function ClaimActions({ claim }: ClaimActionsProps) {
  const router = useRouter()
  const utils = trpc.useUtils()
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const [isApproveOpen, setIsApproveOpen] = useState(false)
  const [isRejectOpen, setIsRejectOpen] = useState(false)
  const [isRequestInfoOpen, setIsRequestInfoOpen] = useState(false)
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false)

  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(claim.assignedTo)
  const [approvedAmount, setApprovedAmount] = useState(claim.amountClaimed)
  const [notes, setNotes] = useState("")

  const { data: users } = trpc.users.list.useQuery()

  const updateStatus = trpc.claims.updateStatus.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claim.id })
      utils.claims.list.invalidate()
      utils.claims.getStats.invalidate()
      toast.success("Status updated successfully")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const assignClaim = trpc.claims.assign.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claim.id })
      utils.claims.list.invalidate()
      setIsAssignOpen(false)
      toast.success("Claim assigned successfully")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const approveClaim = trpc.claims.approve.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claim.id })
      utils.claims.list.invalidate()
      utils.claims.getStats.invalidate()
      setIsApproveOpen(false)
      toast.success("Claim approved successfully")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const rejectClaim = trpc.claims.reject.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claim.id })
      utils.claims.list.invalidate()
      utils.claims.getStats.invalidate()
      setIsRejectOpen(false)
      toast.success("Claim rejected")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const requestInfo = trpc.claims.requestInfo.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claim.id })
      utils.claims.list.invalidate()
      setIsRequestInfoOpen(false)
      setNotes("")
      toast.success("Information request sent")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const addNote = trpc.claims.addNote.useMutation({
    onSuccess: () => {
      utils.claims.getById.invalidate({ id: claim.id })
      setIsAddNoteOpen(false)
      setNotes("")
      toast.success("Note added successfully")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const handleStartReview = () => {
    updateStatus.mutate({ id: claim.id, status: "under_review" })
  }

  const handleStartProcessing = () => {
    updateStatus.mutate({ id: claim.id, status: "processing" })
  }

  const canApprove = ["under_review", "processing", "assigned"].includes(claim.status || "")
  const canReject = ["under_review", "processing", "assigned"].includes(claim.status || "")
  const canStartReview = claim.status === "pending_review"
  const canStartProcessing = ["assigned", "under_review"].includes(claim.status || "")
  const canRequestInfo = !["approved", "rejected", "info_requested"].includes(claim.status || "")
  const isTerminal = ["approved", "rejected"].includes(claim.status || "")

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canStartReview && (
        <Button onClick={handleStartReview} disabled={updateStatus.isPending}>
          {updateStatus.isPending ? <Spinner className="mr-2" /> : <Play className="mr-2 size-4" />}
          Start Review
        </Button>
      )}

      {canStartProcessing && (
        <Button variant="outline" onClick={handleStartProcessing} disabled={updateStatus.isPending}>
          {updateStatus.isPending ? <Spinner className="mr-2" /> : <AlertCircle className="mr-2 size-4" />}
          Start Processing
        </Button>
      )}

      {canApprove && (
        <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
          <DialogTrigger asChild>
            <Button variant="default" className="bg-green-600 hover:bg-green-700">
              <CheckCircle2 className="mr-2 size-4" />
              Approve
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve Claim</DialogTitle>
              <DialogDescription>
                Approve claim {claim.claimNumber}. Enter the approved amount.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="amount">Approved Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="amount"
                    type="number"
                    value={approvedAmount}
                    onChange={(e) => setApprovedAmount(e.target.value)}
                    className="pl-7"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Original claimed amount: ${parseFloat(claim.amountClaimed).toLocaleString()}
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="approve-notes">Notes (optional)</Label>
                <Textarea
                  id="approve-notes"
                  placeholder="Add any notes about this approval..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsApproveOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => approveClaim.mutate({
                  id: claim.id,
                  amountApproved: parseFloat(approvedAmount),
                  notes: notes || undefined,
                })}
                disabled={approveClaim.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {approveClaim.isPending ? <Spinner className="mr-2" /> : null}
                Approve Claim
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {canReject && (
        <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive">
              <XCircle className="mr-2 size-4" />
              Reject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Claim</DialogTitle>
              <DialogDescription>
                Reject claim {claim.claimNumber}. Please provide a reason.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="reject-notes">Rejection Reason (required)</Label>
                <Textarea
                  id="reject-notes"
                  placeholder="Explain why this claim is being rejected..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRejectOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => rejectClaim.mutate({ id: claim.id, notes })}
                disabled={rejectClaim.isPending || !notes.trim()}
              >
                {rejectClaim.isPending ? <Spinner className="mr-2" /> : null}
                Reject Claim
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setIsAssignOpen(true)} disabled={isTerminal}>
            <UserPlus className="mr-2 size-4" />
            Assign
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsAddNoteOpen(true)}>
            <FileText className="mr-2 size-4" />
            Add Note
          </DropdownMenuItem>
          {canRequestInfo && (
            <DropdownMenuItem onClick={() => setIsRequestInfoOpen(true)}>
              <MessageSquare className="mr-2 size-4" />
              Request Info
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Assign Dialog */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Claim</DialogTitle>
            <DialogDescription>
              Assign this claim to a team member for processing.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Assign To</Label>
              <Select value={selectedAssignee ?? undefined} onValueChange={setSelectedAssignee}>
                <SelectTrigger>
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} ({user.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => assignClaim.mutate({ id: claim.id, assigneeId: selectedAssignee })}
              disabled={assignClaim.isPending || !selectedAssignee}
            >
              {assignClaim.isPending ? <Spinner className="mr-2" /> : null}
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Info Dialog */}
      <Dialog open={isRequestInfoOpen} onOpenChange={setIsRequestInfoOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request More Information</DialogTitle>
            <DialogDescription>
              Request additional documents or information from the policyholder.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="info-request">What information do you need?</Label>
              <Textarea
                id="info-request"
                placeholder="Please provide additional photos of the damage..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRequestInfoOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => requestInfo.mutate({ id: claim.id, notes })}
              disabled={requestInfo.isPending || !notes.trim()}
            >
              {requestInfo.isPending ? <Spinner className="mr-2" /> : null}
              Send Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Note Dialog */}
      <Dialog open={isAddNoteOpen} onOpenChange={setIsAddNoteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Note</DialogTitle>
            <DialogDescription>
              Add an internal note to this claim.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="note">Note</Label>
              <Textarea
                id="note"
                placeholder="Enter your note..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddNoteOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => addNote.mutate({ id: claim.id, notes })}
              disabled={addNote.isPending || !notes.trim()}
            >
              {addNote.isPending ? <Spinner className="mr-2" /> : null}
              Add Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
