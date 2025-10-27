import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockPestRequests } from "@/lib/mock-data"
import { FileText, Clock, CheckCircle, XCircle } from "lucide-react"
import type { MockUser } from "@/lib/mock-auth"

export function StaffDashboard({ user }: { user: MockUser }) {
  const myRequests = mockPestRequests.filter((r) => r.createdBy === user.id)
  const pendingRequests = myRequests.filter(
    (r) => r.requestStatus === "submitted" || r.requestStatus === "hod_review" || r.requestStatus === "director_review",
  ).length
  const approvedRequests = myRequests.filter(
    (r) => r.requestStatus === "approved" || r.requestStatus === "in_progress" || r.requestStatus === "completed",
  ).length
  const rejectedRequests = myRequests.filter((r) => r.requestStatus === "rejected").length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Staff Dashboard</h1>
        <p className="text-muted-foreground">Submit and track your service requests.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myRequests.length}</div>
            <p className="text-xs text-muted-foreground">Total submitted</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests}</div>
            <p className="text-xs text-muted-foreground">Under review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedRequests}</div>
            <p className="text-xs text-muted-foreground">Approved requests</p>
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
          <CardTitle>My Recent Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {myRequests.slice(0, 5).map((request) => (
              <div key={request.id} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">{request.clientName}</p>
                  <p className="text-sm text-muted-foreground">{request.requestNumber}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Submitted: {new Date(request.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    request.requestStatus === "approved" || request.requestStatus === "completed"
                      ? "bg-success/10 text-success"
                      : request.requestStatus === "rejected"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-warning/10 text-warning"
                  }`}
                >
                  {request.requestStatus.replace("_", " ")}
                </span>
              </div>
            ))}
            {myRequests.length === 0 && <p className="text-center text-sm text-muted-foreground">No requests yet</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
