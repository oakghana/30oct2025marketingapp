import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockPestRequests } from "@/lib/mock-data"
import { CheckCircle, XCircle, Clock } from "lucide-react"
import type { MockUser } from "@/lib/mock-auth"

export function DirectorDashboard({ user }: { user: MockUser }) {
  const pendingDirectorApproval = mockPestRequests.filter((r) => r.requestStatus === "director_review").length
  const approvedRequests = mockPestRequests.filter((r) => r.directorApprovedBy).length
  const rejectedRequests = mockPestRequests.filter((r) => r.requestStatus === "rejected").length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Director Dashboard</h1>
        <p className="text-muted-foreground">Review and approve requests requiring executive oversight.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingDirectorApproval}</div>
            <p className="text-xs text-muted-foreground">Awaiting your review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedRequests}</div>
            <p className="text-xs text-muted-foreground">Total approved by you</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rejectedRequests}</div>
            <p className="text-xs text-muted-foreground">Declined requests</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Requests Pending Your Approval</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockPestRequests
              .filter((r) => r.requestStatus === "director_review")
              .map((request) => (
                <div key={request.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-medium">{request.clientName}</p>
                    <p className="text-sm text-muted-foreground">{request.requestNumber}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Services: {request.serviceTypes.join(", ")}</p>
                  </div>
                  <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                    Pending Review
                  </span>
                </div>
              ))}
            {mockPestRequests.filter((r) => r.requestStatus === "director_review").length === 0 && (
              <p className="text-center text-sm text-muted-foreground">No pending approvals</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
