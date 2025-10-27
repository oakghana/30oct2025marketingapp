"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, Clock, CheckCircle, Loader2, Plane, Hotel } from "lucide-react"

interface DashboardStats {
  assignedRequests: number
  inProgressRequests: number
  completedRequests: number
  recentRequests: any[]
  pendingFlights: number
  pendingHotels: number
}

export function MarketingDashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<DashboardStats>({
    assignedRequests: 0,
    inProgressRequests: 0,
    completedRequests: 0,
    recentRequests: [],
    pendingFlights: 0,
    pendingHotels: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) {
      console.log("[v0] MarketingDashboard: User not available yet")
      setLoading(false)
      return
    }

    async function fetchStats() {
      try {
        console.log("[v0] MarketingDashboard: Fetching stats for user:", user.id)

        const [pestResponse, flightsResponse, hotelsResponse] = await Promise.all([
          fetch("/api/pest-requests"),
          fetch("/api/flight-requests"),
          fetch("/api/hotel-requests"),
        ])

        const pestData = await pestResponse.json()
        const flightsData = await flightsResponse.json()
        const hotelsData = await hotelsResponse.json()

        const requests = pestData.data || []
        const flights = flightsData.data || []
        const hotels = hotelsData.data || []

        // Filter requests assigned to current user
        const userRequests = requests.filter((r: any) => r.assigned_to === user.id)

        setStats({
          assignedRequests: userRequests.length,
          inProgressRequests: userRequests.filter((r: any) => r.status === "in_progress").length,
          completedRequests: userRequests.filter((r: any) => r.status === "completed").length,
          recentRequests: userRequests.slice(0, 5),
          pendingFlights: flights.filter((f: any) => f.status === "pending").length,
          pendingHotels: hotels.filter((h: any) => h.status === "pending").length,
        })
      } catch (error) {
        console.error("[v0] Error fetching marketing stats:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [user?.id])

  if (!user) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Flights</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingFlights}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Hotels</CardTitle>
            <Hotel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingHotels}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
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
                  <p className="font-medium">{request.client?.name || "Unknown Client"}</p>
                  <p className="text-sm text-muted-foreground">Request #{request.id}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    request.status === "completed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                  }`}
                >
                  {request.status?.replace("_", " ") || "pending"}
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
