"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Clock, Loader2 } from "lucide-react"

interface DashboardStats {
  pendingHODApproval: number
  approvedRequests: number
  rejectedRequests: number
  pendingRequests: any[]
}

export function HODDashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<DashboardStats>({
    pendingHODApproval: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    pendingRequests: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/pest-requests")
        const data = await response.json()
        const requests = data.requests || []

        setStats({
          pendingHODApproval: requests.filter((r: any) => r.request_status === "hod_review").length,
          approvedRequests: requests.filter((r: any) => r.hod_approved_by).length,
          rejectedRequests: requests.filter((r: any) => r.request_status === "rejected").length,
          pendingRequests: requests.filter((r: any) => r.request_status === "hod_review").slice(0, 5),
        })
      } catch (error) {
        console.error("[v0] Error fetching HOD stats:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">HOD Dashboard</h1>
        <p className="text-muted-foreground">Manage department requests and first-level approvals.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingHODApproval}</div>
            <p className="text-xs text-muted-foreground">Awaiting your review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approvedRequests}</div>
            <p className="text-xs text-muted-foreground">Total approved by you</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rejectedRequests}</div>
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
            {stats.pendingRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">{request.client_name}</p>
                  <p className="text-sm text-muted-foreground">{request.request_number}</p>
                </div>
                <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                  Pending Review
                </span>
              </div>
            ))}
            {stats.pendingRequests.length === 0 && (
              <p className="text-center text-sm text-muted-foreground">No pending approvals</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
