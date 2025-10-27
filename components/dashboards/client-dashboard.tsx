"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Clock, Bug } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

export function ClientDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    activeRequests: 0,
    pendingUpdates: 0,
  })
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      if (!user) return

      try {
        const response = await fetch(`/api/pest-requests?userId=${user.id}&userRole=${user.role_name}`)
        const result = await response.json()

        if (result.success) {
          const userRequests = result.data
          setRequests(userRequests.slice(0, 5)) // Show latest 5
          setStats({
            activeRequests: userRequests.filter(
              (r: any) => r.status === "pending" || r.status === "assigned" || r.status === "in progress",
            ).length,
            pendingUpdates: userRequests.filter((r: any) => r.status === "pending").length,
          })
        }
      } catch (error) {
        console.error("[v0] Error fetching client data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Client Dashboard</h1>
        <p className="text-muted-foreground">Track your service requests and updates.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeRequests}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Updates</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingUpdates}</div>
            <p className="text-xs text-muted-foreground">Awaiting information</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>My Service Requests</CardTitle>
          <Link href="/dashboard/pest-requests">
            <Button size="sm" variant="outline">
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="text-center py-8">
              <Bug className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">No service requests found</p>
              <Link href="/dashboard/requests/new?type=pest-control">
                <Button>Create New Request</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <div key={request.id} className="flex items-center justify-between border rounded-lg p-4">
                  <div className="space-y-1">
                    <p className="font-medium">{request.client?.name || "Service Request"}</p>
                    <p className="text-sm text-muted-foreground">{request.service_type}</p>
                    <Badge variant={request.status === "completed" ? "default" : "secondary"}>{request.status}</Badge>
                  </div>
                  <Link href={`/dashboard/pest-requests/${request.id}`}>
                    <Button size="sm" variant="ghost">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
