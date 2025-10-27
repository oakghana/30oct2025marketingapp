"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Clock } from "lucide-react"

interface DirectorStats {
  totalRequests: number
  pendingApprovals: number
  totalRevenue: number
  activeUsers: number
}

interface PestRequest {
  id: string
  request_number: string
  client_name: string
  service_types: string[]
  status: string
}

export function DirectorDashboard() {
  const [stats, setStats] = useState<DirectorStats>({
    totalRequests: 0,
    pendingApprovals: 0,
    totalRevenue: 0,
    activeUsers: 0,
  })
  const [pendingRequests, setPendingRequests] = useState<PestRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, requestsRes] = await Promise.all([
          fetch("/api/dashboard/director-stats"),
          fetch("/api/pest-requests?status=director_review"),
        ])

        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setStats(statsData)
        }

        if (requestsRes.ok) {
          const requestsData = await requestsRes.json()
          setPendingRequests(requestsData.requests || [])
        }
      } catch (error) {
        console.error("Error fetching director dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>
  }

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
            <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">Awaiting your review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRequests}</div>
            <p className="text-xs text-muted-foreground">All time requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <XCircle className="h-4 w-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsers}</div>
            <p className="text-xs text-muted-foreground">System users</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Requests Pending Your Approval</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">{request.client_name}</p>
                  <p className="text-sm text-muted-foreground">{request.request_number}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Services: {request.service_types?.join(", ") || "N/A"}
                  </p>
                </div>
                <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                  Pending Review
                </span>
              </div>
            ))}
            {pendingRequests.length === 0 && (
              <p className="text-center text-sm text-muted-foreground">No pending approvals</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
