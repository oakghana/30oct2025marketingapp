"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { CheckCircle, XCircle, MessageSquare, ChevronDown, ChevronUp, Clock, User } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ApprovalCardProps {
  request: {
    id: string
    title: string
    type: string
    requestedBy: string
    department: string
    amount: string
    priority: string
    date: string
    currentLevel: string
    description: string
  }
  userRole: string
}

export function ApprovalCard({ request, userRole }: ApprovalCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [comments, setComments] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const handleApprove = async () => {
    setIsProcessing(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    toast({
      title: "Request Approved",
      description: `${request.id} has been approved and moved to the next level.`,
    })

    setIsProcessing(false)
    setShowApproveDialog(false)
    setComments("")
  }

  const handleReject = async () => {
    if (!comments.trim()) {
      toast({
        title: "Comments Required",
        description: "Please provide a reason for rejection.",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    toast({
      title: "Request Rejected",
      description: `${request.id} has been rejected and returned to the requester.`,
    })

    setIsProcessing(false)
    setShowRejectDialog(false)
    setComments("")
  }

  const getPriorityVariant = (priority: string) => {
    if (priority === "High") return "destructive"
    if (priority === "Medium") return "default"
    return "secondary"
  }

  const approvalHistory = [
    { level: "Staff", status: "Submitted", date: request.date, by: request.requestedBy },
    { level: "HOD", status: "Pending", date: "-", by: "-" },
    { level: "Director", status: "Pending", date: "-", by: "-" },
  ]

  return (
    <>
      <div className="border rounded-lg p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="font-medium text-foreground">{request.title}</h3>
              <Badge variant="outline">{request.type}</Badge>
              <Badge variant={getPriorityVariant(request.priority)}>{request.priority} Priority</Badge>
              <Badge variant="secondary">
                <Clock className="h-3 w-3 mr-1" />
                {request.currentLevel} Review
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
              <span className="font-mono">{request.id}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {request.requestedBy}
              </span>
              <span>•</span>
              <span>{request.department}</span>
              <span>•</span>
              <span>{request.date}</span>
              <span>•</span>
              <span className="font-medium text-foreground">{request.amount}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="ml-4 flex-shrink-0">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t">
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">{request.description}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Approval Workflow</h4>
              <div className="space-y-2">
                {approvalHistory.map((step, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div
                      className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                        step.status === "Submitted"
                          ? "bg-success/20 text-success"
                          : step.status === "Pending"
                            ? "bg-amber-100 text-amber-600"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {step.status === "Submitted" ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{step.level}</p>
                      <p className="text-xs text-muted-foreground">
                        {step.status} {step.by !== "-" && `by ${step.by}`} {step.date !== "-" && `on ${step.date}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            <MessageSquare className="h-4 w-4 mr-2" />
            Add Comment
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowRejectDialog(true)} className="bg-transparent">
            <XCircle className="h-4 w-4 mr-2" />
            Reject
          </Button>
          <Button size="sm" onClick={() => setShowApproveDialog(true)}>
            <CheckCircle className="h-4 w-4 mr-2" />
            Approve
          </Button>
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Request</DialogTitle>
            <DialogDescription>
              You are about to approve {request.id}. This will move the request to the next approval level.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="approve-comments">Comments (Optional)</Label>
              <Textarea
                id="approve-comments"
                placeholder="Add any comments or notes about this approval..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={3}
              />
            </div>
            <div className="rounded-lg bg-muted p-3 space-y-1">
              <p className="text-sm font-medium text-foreground">{request.title}</p>
              <p className="text-sm text-muted-foreground">Amount: {request.amount}</p>
              <p className="text-sm text-muted-foreground">Requested by: {request.requestedBy}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button onClick={handleApprove} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Confirm Approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting {request.id}. This will be sent to the requester.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reject-comments">Reason for Rejection *</Label>
              <Textarea
                id="reject-comments"
                placeholder="Explain why this request is being rejected..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={4}
                required
              />
            </div>
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 space-y-1">
              <p className="text-sm font-medium text-foreground">{request.title}</p>
              <p className="text-sm text-muted-foreground">Amount: {request.amount}</p>
              <p className="text-sm text-muted-foreground">Requested by: {request.requestedBy}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
