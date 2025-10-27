"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, CheckCircle, CreditCard, AlertCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

interface DashboardStats {
  totalRequests: number
  pendingApprovals: number
  activeInvoices: number
  overdueInvoices: number
}

interface RecentRequest {
  id: string
  request_number: string
  client_name: string
  status: string
  created_at: string
}

export function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    pendingApprovals: 0,
    activeInvoices: 0,
    overdueInvoices: 0,
  })
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch real statistics from API
        const [requestsRes, invoicesRes] = await Promise.all([fetch("/api/pest-requests"), fetch("/api/invoices")])

        if (requestsRes.ok && invoicesRes.ok) {
          const requestsData = await requestsRes.json()
          const invoicesData = await invoicesRes.json()

          const requests = requestsData.requests || []
          const invoices = invoicesData.invoices || []

          setStats({
            totalRequests: requests.length,
            pendingApprovals: requests.filter(
              (r: any) => r.status === "submitted" || r.status === "pending" || r.status === "under_review",
            ).length,
            activeInvoices: invoices.filter((i: any) => i.status === "pending" || i.status === "sent").length,
            overdueInvoices: invoices.filter((i: any) => i.status === "overdue").length,
          })

          setRecentRequests(requests.slice(0, 5))
        }
      } catch (error) {
        console.error("[v0] Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (!user) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.full_name}!</h1>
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
            <div className="text-2xl font-bold">{loading ? "..." : stats.totalRequests}</div>
            <p className="text-xs text-muted-foreground">All pest service requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Invoices</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.activeInvoices}</div>
            <p className="text-xs text-muted-foreground">Pending payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{loading ? "..." : stats.overdueInvoices}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading requests...</div>
          ) : recentRequests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No requests found</div>
          ) : (
            <div className="space-y-4">
              {recentRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{request.client_name || "Unknown Client"}</p>
                    <p className="text-sm text-muted-foreground">{request.request_number}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      request.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : request.status === "submitted" || request.status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {request.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
