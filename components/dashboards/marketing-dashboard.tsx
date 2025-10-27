"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, Clock, CheckCircle, Loader2 } from "lucide-react"

interface DashboardStats {
  assignedRequests: number
  inProgressRequests: number
  completedRequests: number
  recentRequests: any[]
}

export function MarketingDashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<DashboardStats>({
    assignedRequests: 0,
    inProgressRequests: 0,
    completedRequests: 0,
    recentRequests: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/pest-requests")
        const data = await response.json()
        const requests = data.requests || []

        // Filter requests assigned to current user
        const userRequests = requests.filter((r: any) => r.assigned_to === user.id)

        setStats({
          assignedRequests: userRequests.length,
          inProgressRequests: userRequests.filter((r: any) => r.request_status === "in_progress").length,
          completedRequests: userRequests.filter((r: any) => r.request_status === "completed").length,
          recentRequests: userRequests.slice(0, 5),
        })
      } catch (error) {
        console.error("[v0] Error fetching marketing stats:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [user.id])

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
            <div className="text-2xl font-bold">{stats.assignedRequests}</div>
            <p className="text-xs text-muted-foreground">Total assigned to you</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgressRequests}</div>
            <p className="text-xs text-muted-foreground">Currently working on</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedRequests}</div>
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
            {stats.recentRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">{request.client_name}</p>
                  <p className="text-sm text-muted-foreground">{request.request_number}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    request.request_status === "completed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                  }`}
                >
                  {request.request_status.replace("_", " ")}
                </span>
              </div>
            ))}
            {stats.recentRequests.length === 0 && (
              <p className="text-center text-sm text-muted-foreground">No assigned requests</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
