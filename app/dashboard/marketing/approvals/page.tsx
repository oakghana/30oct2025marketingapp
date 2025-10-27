"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle, XCircle, Eye, Users } from "lucide-react"
import { mockRequests } from "@/lib/mock-data"

export default function ApprovalQueuePage() {
  // Filter for HOD approved requests waiting for Marketing Head approval
  const hodApprovedRequests = mockRequests.filter((req) => req.status === "Approved" && req.approvedBy?.includes("HOD"))

  const handleApprove = (id: string) => {
    console.log("[v0] Approving request:", id)
    // Approval logic here
  }

  const handleReject = (id: string) => {
    console.log("[v0] Rejecting request:", id)
    // Rejection logic here
  }

  const handleAssign = (id: string) => {
    console.log("[v0] Assigning request:", id)
    // Assignment logic here
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Approval Queue</h1>
        <p className="text-muted-foreground mt-1">Review and approve HOD-approved requests</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>HOD Approved Requests</CardTitle>
          <CardDescription>Requests awaiting your approval and team assignment</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Approved By</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hodApprovedRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.id}</TableCell>
                  <TableCell className="capitalize">{request.type.replace("-", " ")}</TableCell>
                  <TableCell>{request.title}</TableCell>
                  <TableCell>{request.requestedBy}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{request.approvedBy}</Badge>
                  </TableCell>
                  <TableCell>{new Date(request.date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleAssign(request.id)}>
                        <Users className="mr-1 h-3 w-3" />
                        Assign Team
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="mr-1 h-3 w-3" />
                        View
                      </Button>
                      <Button size="sm" onClick={() => handleApprove(request.id)}>
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleReject(request.id)}>
                        <XCircle className="mr-1 h-3 w-3" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
