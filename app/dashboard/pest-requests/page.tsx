"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Download, Eye, Plus } from "lucide-react"
import Link from "next/link"
import { getCurrentUser } from "@/lib/mock-auth"
import { mockPestRequests } from "@/lib/mock-data"
import { generatePDF } from "@/lib/pdf-utils"
import { useToast } from "@/hooks/use-toast"

export default function PestRequestsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [entriesPerPage, setEntriesPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [user, setUser] = useState<any>(null)
  const { toast } = useToast()

  useEffect(() => {
    const currentUser = getCurrentUser()
    setUser(currentUser)
  }, [])

  // Filter requests for current client
  const filteredRequests = mockPestRequests.filter((request) => {
    const matchesSearch =
      request.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.serviceType.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || request.status.toLowerCase() === statusFilter.toLowerCase()

    // Clients only see their own requests
    const matchesUser = user?.role === "client" ? request.clientEmail === user.email : true

    return matchesSearch && matchesStatus && matchesUser
  })

  const totalPages = Math.ceil(filteredRequests.length / entriesPerPage)
  const startIndex = (currentPage - 1) * entriesPerPage
  const paginatedRequests = filteredRequests.slice(startIndex, startIndex + entriesPerPage)

  const handleDownloadPDF = (request: any) => {
    const pdfData = {
      title: "Pest Control Request",
      headers: ["Field", "Value"],
      rows: [
        ["Request ID", request.id],
        ["Client Name", request.clientName],
        ["Date Required", new Date(request.dateRequired).toLocaleDateString()],
        ["Service Type", request.serviceType],
        ["Location", request.location],
        ["Status", request.status],
        ["Priority", request.priority],
        ["Description", request.description || "N/A"],
      ],
      summary: `Request submitted on ${new Date(request.createdAt).toLocaleDateString()}`,
    }

    generatePDF(pdfData)
    toast({
      title: "PDF Downloaded",
      description: "Your pest control request has been downloaded.",
    })
  }

  const handleDownloadAll = () => {
    const pdfData = {
      title: "All Pest Control Requests",
      headers: ["ID", "Client", "Date", "Service Type", "Location", "Status"],
      rows: filteredRequests.map((req) => [
        req.id,
        req.clientName,
        new Date(req.dateRequired).toLocaleDateString(),
        req.serviceType,
        req.location,
        req.status,
      ]),
      summary: `Total Requests: ${filteredRequests.length}`,
    }

    generatePDF(pdfData)
    toast({
      title: "PDF Downloaded",
      description: `Downloaded ${filteredRequests.length} pest control requests.`,
    })
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-500/10 text-green-700 dark:text-green-400"
      case "pending":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
      case "in progress":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
      case "cancelled":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manage Pests Requests</h1>
          <p className="text-muted-foreground mt-1">View and track your pest control service requests</p>
        </div>
        <Link href="/dashboard/requests/new?type=pest-control">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add A Pest Request
          </Button>
        </Link>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Pests</CardTitle>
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
                  <SelectItem value="in progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={handleDownloadAll}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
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
                  <TableHead>NAME</TableHead>
                  <TableHead>DATE REQUIRED</TableHead>
                  <TableHead>TYPE OF SERVICES</TableHead>
                  <TableHead>STATUS</TableHead>
                  <TableHead>LOCATION</TableHead>
                  <TableHead className="text-right">Take Action Here</TableHead>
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
                      <TableCell className="font-medium">{request.clientName}</TableCell>
                      <TableCell>{new Date(request.dateRequired).toLocaleDateString()}</TableCell>
                      <TableCell>{request.serviceType}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                      </TableCell>
                      <TableCell>{request.location}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadPDF(request)}
                            title="Download PDF"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="View Details">
                            <Eye className="h-4 w-4" />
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
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
