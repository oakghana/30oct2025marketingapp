import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockPestRequests, mockMeetings, mockInvoices } from "@/lib/mock-data"
import { FileText, CheckCircle, CreditCard, AlertCircle } from "lucide-react"
import type { MockUser } from "@/lib/mock-auth"

export function AdminDashboard({ user }: { user: MockUser }) {
  const totalRequests = mockPestRequests.length
  const pendingApprovals = mockPestRequests.filter(
    (r) => r.requestStatus === "submitted" || r.requestStatus === "hod_review" || r.requestStatus === "director_review",
  ).length
  const activeInvoices = mockInvoices.filter((i) => i.paymentStatus === "pending").length
  const overdueInvoices = mockInvoices.filter((i) => i.paymentStatus === "overdue").length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.name}!</h1>
        <p className="text-muted-foreground">Here's what's happening with your system today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests}</div>
            <p className="text-xs text-muted-foreground">All pest service requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Invoices</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeInvoices}</div>
            <p className="text-xs text-muted-foreground">Pending payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueInvoices}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockPestRequests.slice(0, 3).map((request) => (
                <div key={request.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{request.clientName}</p>
                    <p className="text-sm text-muted-foreground">{request.requestNumber}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      request.requestStatus === "approved"
                        ? "bg-success/10 text-success"
                        : request.requestStatus === "submitted"
                          ? "bg-warning/10 text-warning"
                          : "bg-info/10 text-info"
                    }`}
                  >
                    {request.requestStatus.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockMeetings
                .filter((m) => m.status === "yet_to_start")
                .slice(0, 3)
                .map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                    <div>
                      <p className="font-medium">{meeting.department}</p>
                      <p className="text-sm text-muted-foreground">
                        {meeting.meetingDate} at {meeting.meetingTime}
                      </p>
                    </div>
                    <span className="text-sm font-medium">{meeting.numberOfParticipants} people</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
