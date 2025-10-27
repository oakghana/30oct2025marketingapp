"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Eye, Plus, CheckCircle2, Circle, Clock } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

export default function PestRequestsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [entriesPerPage, setEntriesPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { user } = useAuth()

  useEffect(() => {
    async function fetchRequests() {
      if (!user) return

      try {
        console.log("[v0] Fetching pest requests for user:", user.id, "role:", user.role_name)
        const response = await fetch(`/api/pest-requests?userId=${user.id}&userRole=${user.role_name}`)
        const result = await response.json()

        if (result.success) {
          console.log("[v0] Loaded", result.data.length, "pest requests")
          setRequests(result.data)
        } else {
          throw new Error(result.error || "Failed to load requests")
        }
      } catch (error) {
        console.error("[v0] Error fetching pest requests:", error)
        toast({
          title: "Error",
          description: "Failed to load pest requests",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchRequests()
  }, [user, toast])

  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.requested_by_user?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.requested_by_user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.location?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.service_type?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || request.status?.toLowerCase() === statusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(filteredRequests.length / entriesPerPage)
  const startIndex = (currentPage - 1) * entriesPerPage
  const paginatedRequests = filteredRequests.slice(startIndex, startIndex + entriesPerPage)

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-500/10 text-green-700 dark:text-green-400"
      case "pending":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
      case "in progress":
      case "assigned":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
      case "cancelled":
      case "rejected":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
    }
  }

  const renderWorkflowStatus = (workflow: any) => {
    const stages = [
      { label: "Request", completed: workflow.requestSubmitted },
      { label: "Assigned", completed: workflow.marketingAssigned },
      { label: "Estimate", completed: workflow.estimateCreated },
      { label: "Approved", completed: workflow.estimateApproved },
      { label: "Invoice", completed: workflow.invoiceGenerated },
      { label: "Sent", completed: workflow.invoiceSent },
      { label: "Payment", completed: workflow.paymentReceived },
      { label: "Completed", completed: workflow.paymentCompleted },
    ]

    return (
      <div className="flex items-center gap-1">
        {stages.map((stage, index) => (
          <div key={index} className="flex items-center">
            {stage.completed ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" title={stage.label} />
            ) : (
              <Circle className="h-4 w-4 text-gray-300" title={stage.label} />
            )}
            {index < stages.length - 1 && <div className="w-2 h-0.5 bg-gray-300" />}
          </div>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Clock className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
          <p className="text-muted-foreground">Loading pest requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manage Pest Requests</h1>
          <p className="text-muted-foreground mt-1">
            View and track pest control service requests through the entire workflow
          </p>
        </div>
        <Link href="/dashboard/pest-requests/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add A Pest Request
          </Button>
        </Link>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Pest Requests</CardTitle>
          <CardDescription>Filter and search your pest control requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Show</span>
              <Select value={entriesPerPage.toString()} onValueChange={(v) => setEntriesPerPage(Number(v))}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">entries</span>
            </div>

            <div className="flex flex-1 items-center gap-2 md:max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">S/N</TableHead>
                  <TableHead>REQUESTER</TableHead>
                  <TableHead>SERVICE TYPE</TableHead>
                  <TableHead>STATUS</TableHead>
                  <TableHead>LOCATION</TableHead>
                  <TableHead>WORKFLOW PROGRESS</TableHead>
                  <TableHead className="text-right">ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No pest control requests found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRequests.map((request, index) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{startIndex + index + 1}</TableCell>
                      <TableCell className="font-medium">
                        {request.requested_by_user?.full_name || request.requested_by_user?.email || "N/A"}
                      </TableCell>
                      <TableCell>{request.service_type || "N/A"}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(request.status)}>{request.status || "Pending"}</Badge>
                      </TableCell>
                      <TableCell>{request.location?.name || "N/A"}</TableCell>
                      <TableCell>{renderWorkflowStatus(request.workflowStatus)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" title="View Details" asChild>
                            <Link href={`/dashboard/pest-requests/${request.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-6 py-4">
              <p className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(startIndex + entriesPerPage, filteredRequests.length)} of{" "}
                {filteredRequests.length} entries
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className="w-8"
                    >
                      {page}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
