import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockPestRequests } from "@/lib/mock-data"
import { Briefcase, Clock, CheckCircle } from "lucide-react"
import type { MockUser } from "@/lib/mock-auth"

export function MarketingDashboard({ user }: { user: MockUser }) {
  const assignedRequests = mockPestRequests.filter((r) => r.assignedTo === user.id).length
  const inProgressRequests = mockPestRequests.filter(
    (r) => r.assignedTo === user.id && r.requestStatus === "in_progress",
  ).length
  const completedRequests = mockPestRequests.filter(
    (r) => r.assignedTo === user.id && r.requestStatus === "completed",
  ).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Marketing Dashboard</h1>
        <p className="text-muted-foreground">Manage your assigned requests and campaigns.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assigned Requests</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignedRequests}</div>
            <p className="text-xs text-muted-foreground">Total assigned to you</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgressRequests}</div>
            <p className="text-xs text-muted-foreground">Currently working on</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedRequests}</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Assigned Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockPestRequests
              .filter((r) => r.assignedTo === user.id)
              .map((request) => (
                <div key={request.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-medium">{request.clientName}</p>
                    <p className="text-sm text-muted-foreground">{request.requestNumber}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      request.requestStatus === "completed"
                        ? "bg-success/10 text-success"
                        : "bg-warning/10 text-warning"
                    }`}
                  >
                    {request.requestStatus.replace("_", " ")}
                  </span>
                </div>
              ))}
            {mockPestRequests.filter((r) => r.assignedTo === user.id).length === 0 && (
              <p className="text-center text-sm text-muted-foreground">No assigned requests</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
