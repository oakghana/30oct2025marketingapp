"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react"
import { ApprovalCard } from "@/components/approvals/approval-card"

const mockPendingApprovals = [
  {
    id: "REQ-2025-001",
    title: "Pest Control - Head Office",
    type: "Pest Control",
    requestedBy: "John Mensah",
    department: "Administration",
    amount: "GHS 2,500",
    priority: "High",
    date: "2025-01-15",
    currentLevel: "HOD",
    description: "Urgent pest control needed for main office building due to rodent sighting.",
  },
  {
    id: "REQ-2025-006",
    title: "Client Meeting - XYZ Corp",
    type: "Meeting",
    requestedBy: "Sarah Osei",
    department: "Marketing",
    amount: "GHS 1,800",
    priority: "Medium",
    date: "2025-01-16",
    currentLevel: "HOD",
    description: "Quarterly business review meeting with key client.",
  },
  {
    id: "REQ-2025-007",
    title: "Business Cards - New Hires",
    type: "Business Cards",
    requestedBy: "Grace Mensah",
    department: "HR",
    amount: "GHS 600",
    priority: "Low",
    date: "2025-01-14",
    currentLevel: "HOD",
    description: "Business cards for 3 new employees starting next month.",
  },
]

const mockApprovedRequests = [
  {
    id: "REQ-2025-002",
    title: "Pest Control - Warehouse",
    type: "Pest Control",
    requestedBy: "Peter Boateng",
    department: "Operations",
    amount: "GHS 3,200",
    priority: "High",
    date: "2025-01-10",
    approvedBy: "Director",
    approvedDate: "2025-01-12",
  },
  {
    id: "REQ-2025-003",
    title: "Annual Conference Meeting",
    type: "Meeting",
    requestedBy: "Kwame Asante",
    department: "Sales",
    amount: "GHS 2,500",
    priority: "Medium",
    date: "2025-01-08",
    approvedBy: "Director",
    approvedDate: "2025-01-11",
  },
]

export default function ApprovalsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Check if user has appropriate role for approvals
    if (!loading && user) {
      const allowedRoles = ["admin", "director", "hod"]
      if (!allowedRoles.includes(user.role_name)) {
        router.push("/dashboard")
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading approvals...</p>
        </div>
      </div>
    )
  }

  if (!user || !["admin", "director", "hod"].includes(user.role_name)) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Approvals</h1>
        <p className="text-muted-foreground mt-1">Review and approve pending requests</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Your Approval</CardTitle>
            <Clock className="h-5 w-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{mockPendingApprovals.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Requires action</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved Today</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">5</div>
            <p className="text-xs text-muted-foreground mt-1">Processed today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rejected</CardTitle>
            <XCircle className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">2</div>
            <p className="text-xs text-muted-foreground mt-1">This week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Response Time</CardTitle>
            <AlertCircle className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">3.2h</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-success">-0.8h</span> improvement
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Approval Tabs */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending
            <Badge variant="secondary" className="ml-2">
              {mockPendingApprovals.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Requests awaiting your review and approval</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockPendingApprovals.map((request) => (
                  <ApprovalCard key={request.id} request={request} userRole={user?.role_name || ""} />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approved Requests</CardTitle>
              <CardDescription>Recently approved requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockApprovedRequests.map((request) => (
                  <div key={request.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground">{request.title}</h3>
                          <Badge variant="outline">{request.type}</Badge>
                          <Badge variant="default">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approved
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="font-mono">{request.id}</span>
                          <span>•</span>
                          <span>By: {request.requestedBy}</span>
                          <span>•</span>
                          <span>{request.department}</span>
                          <span>•</span>
                          <span className="font-medium text-foreground">{request.amount}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Approved by {request.approvedBy} on {request.approvedDate}
                        </p>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rejected Requests</CardTitle>
              <CardDescription>Requests that were not approved</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No rejected requests</h3>
                <p className="text-sm text-muted-foreground">All recent requests have been approved or are pending</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval History</CardTitle>
              <CardDescription>Complete history of all approval actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...mockApprovedRequests, ...mockPendingApprovals.slice(0, 2)].map((request, index) => (
                  <div key={request.id} className="flex items-start gap-4 border-b pb-4 last:border-0">
                    <div className="flex-shrink-0 mt-1">
                      {index < 2 ? (
                        <CheckCircle className="h-5 w-5 text-success" />
                      ) : (
                        <Clock className="h-5 w-5 text-amber-600" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-foreground">{request.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {request.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {request.requestedBy} • {request.department} • {request.amount}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {index < 2
                          ? `Approved on ${"approvedDate" in request ? request.approvedDate : ""}`
                          : `Submitted on ${request.date}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
