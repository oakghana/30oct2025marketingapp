"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MoreVertical, Search, Download, Printer, Edit, Trash2, Eye } from "lucide-react"
import { mockRequests } from "@/lib/mock-data"
import Link from "next/link"
import { generatePestControlPDF, generateBusinessCardPDF, openPDFInNewWindow } from "@/lib/pdf-templates"
import { useToast } from "@/hooks/use-toast"

export default function MyRequestsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const { toast } = useToast()

  // Filter requests for current user (staff)
  const myRequests = mockRequests.filter((req) => req.requestedBy === "Akua Mensah")

  const filteredRequests = myRequests.filter(
    (request) =>
      request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.status.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return "default"
      case "pending":
        return "secondary"
      case "rejected":
        return "destructive"
      default:
        return "outline"
    }
  }

  const canDelete = (status: string) => {
    // Staff can only delete pending requests, not approved ones
    return status.toLowerCase() === "pending"
  }

  const handleDelete = (id: string, status: string) => {
    if (!canDelete(status)) {
      toast({
        title: "Cannot delete",
        description: "You cannot delete an approved request. Only administrators can delete approved requests.",
        variant: "destructive",
      })
      return
    }
    if (confirm("Are you sure you want to delete this request?")) {
      toast({ title: "Request deleted", description: `Request ${id} has been deleted` })
    }
  }

  const handlePrint = (request: (typeof mockRequests)[0]) => {
    if (request.type === "pest-control") {
      const pdfData = {
        id: request.id,
        fullName: request.requestedBy,
        designation: "Staff Member",
        department: "General Services",
        facilitiesToBeTreated: request.title,
        location: request.location || "N/A",
        services: {
          insectControl: true,
          rodentControl: false,
          reptileControl: false,
        },
        dateRequired: request.date,
        telephone: "0244758341",
        applicantSignatureDate: request.date,
        isStaff: true,
      }
      const html = generatePestControlPDF(pdfData)
      openPDFInNewWindow(html)
    } else if (request.type === "business-card") {
      const pdfData = {
        id: request.id,
        requestingStaff: request.requestedBy,
        rank: "Manager",
        department: "Marketing",
        location: request.location || "Accra",
        dateTime: new Date(request.date).toLocaleString(),
        corporatePostpaid: "0244758341",
        personalNumber: "+233-571-461-114",
        landlineNumber: "+233-571-461-114",
        corporateEmail: "staff@qccgh.com",
        personalEmail: "staff@yahoo.com",
        remarks: request.title,
      }
      const html = generateBusinessCardPDF(pdfData)
      openPDFInNewWindow(html)
    }
  }

  const handleDownload = (request: (typeof mockRequests)[0]) => {
    handlePrint(request)
    toast({ title: "Downloading", description: "Your request is being downloaded" })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Requests</h1>
        <p className="text-muted-foreground mt-1">View and manage all your service requests</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All My Requests</CardTitle>
              <CardDescription>Track the status of your requests</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search requests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
              <Button asChild>
                <Link href="/dashboard/requests/new">New Request</Link>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Approved By</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.id}</TableCell>
                  <TableCell className="capitalize">{request.type.replace("-", " ")}</TableCell>
                  <TableCell>{request.title}</TableCell>
                  <TableCell>{new Date(request.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(request.status)}>{request.status}</Badge>
                  </TableCell>
                  <TableCell>{request.approvedBy || "-"}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/requests/${request.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        {request.status.toLowerCase() === "pending" && (
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/requests/${request.id}/edit`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handlePrint(request)}>
                          <Printer className="mr-2 h-4 w-4" />
                          Print
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(request)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        {canDelete(request.status) && (
                          <>
                            <DropdownMenuItem
                              onClick={() => handleDelete(request.id, request.status)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                        {!canDelete(request.status) && request.status.toLowerCase() === "approved" && (
                          <DropdownMenuItem disabled className="text-muted-foreground">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete (Admin Only)
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
