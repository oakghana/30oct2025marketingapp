"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import Link from "next/link"
import { SortableTable, type Column } from "@/components/ui/sortable-table"
import { getCurrentUser } from "@/lib/mock-auth"
import { filterDataByRole } from "@/lib/role-permissions"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { generatePDF } from "@/lib/pdf-generator"
import { useToast } from "@/hooks/use-toast"

const mockRequests = [
  {
    id: "REQ-2025-001",
    title: "Pest Control - Head Office",
    type: "Pest Control",
    requestedBy: "John Mensah",
    department: "Administration",
    status: "Pending HOD",
    priority: "High",
    date: "2025-01-15",
    amount: "GHS 2,500",
    location: "Accra",
    region: "Greater Accra",
    createdBy: "1",
  },
  {
    id: "REQ-2025-002",
    title: "Client Meeting - ABC Corp",
    type: "Meeting",
    requestedBy: "Sarah Osei",
    department: "Marketing",
    status: "Approved",
    priority: "Medium",
    date: "2025-01-16",
    amount: "GHS 1,200",
    location: "Kumasi",
    region: "Ashanti",
    createdBy: "4",
  },
  {
    id: "REQ-2025-003",
    title: "Business Cards - Sales Team",
    type: "Business Cards",
    requestedBy: "Kwame Asante",
    department: "Sales",
    status: "In Progress",
    priority: "Low",
    date: "2025-01-14",
    amount: "GHS 800",
    location: "Takoradi",
    region: "Western",
    createdBy: "6",
  },
  {
    id: "REQ-2025-004",
    title: "Pest Control - Warehouse",
    type: "Pest Control",
    requestedBy: "Grace Mensah",
    department: "Operations",
    status: "Pending Director",
    priority: "High",
    date: "2025-01-13",
    amount: "GHS 3,200",
    location: "Accra",
    region: "Greater Accra",
    createdBy: "1",
  },
  {
    id: "REQ-2025-005",
    title: "Quarterly Review Meeting",
    type: "Meeting",
    requestedBy: "Peter Boateng",
    department: "Finance",
    status: "Completed",
    priority: "Medium",
    date: "2025-01-10",
    amount: "GHS 1,500",
    location: "Accra",
    region: "Greater Accra",
    createdBy: "5",
  },
]

export default function RequestsPage() {
  const currentUser = getCurrentUser()
  const { toast } = useToast()

  const filteredRequests = filterDataByRole(
    mockRequests,
    currentUser?.role || "client",
    currentUser?.location,
    currentUser?.id,
    currentUser?.location,
  )

  const getStatusVariant = (status: string) => {
    if (status === "Completed" || status === "Approved") return "default"
    if (status === "Rejected") return "destructive"
    if (status.includes("Pending")) return "secondary"
    return "outline"
  }

  const getPriorityVariant = (priority: string) => {
    if (priority === "High") return "destructive"
    if (priority === "Medium") return "default"
    return "secondary"
  }

  const handleAction = (action: string, item: (typeof mockRequests)[0]) => {
    switch (action) {
      case "view":
        toast({ title: "Opening request details", description: `Viewing ${item.id}` })
        break
      case "edit":
        toast({ title: "Opening editor", description: `Editing ${item.id}` })
        break
      case "approve":
        toast({ title: "Request approved", description: `${item.id} has been approved` })
        break
      case "reject":
        toast({ title: "Request rejected", description: `${item.id} has been rejected` })
        break
      case "download":
        generatePDF({
          title: "Request Details",
          subtitle: `Request ID: ${item.id}`,
          date: new Date().toLocaleDateString(),
          data: [item],
          columns: [
            { key: "id", label: "Request ID" },
            { key: "title", label: "Title" },
            { key: "type", label: "Type" },
            { key: "requestedBy", label: "Requested By" },
            { key: "department", label: "Department" },
            { key: "status", label: "Status" },
            { key: "priority", label: "Priority" },
            { key: "date", label: "Date" },
            { key: "amount", label: "Amount" },
          ],
        })
        break
    }
  }

  const columns: Column<(typeof mockRequests)[0]>[] = [
    { key: "id", label: "Request ID", sortable: true },
    { key: "title", label: "Title", sortable: true },
    {
      key: "type",
      label: "Type",
      sortable: true,
      render: (item) => <Badge variant="outline">{item.type}</Badge>,
    },
    { key: "requestedBy", label: "Requested By", sortable: true },
    { key: "department", label: "Department", sortable: true },
    { key: "location", label: "Location", sortable: true },
    {
      key: "priority",
      label: "Priority",
      sortable: true,
      render: (item) => <Badge variant={getPriorityVariant(item.priority)}>{item.priority}</Badge>,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (item) => <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>,
    },
    { key: "date", label: "Date", sortable: true },
    { key: "amount", label: "Amount", sortable: true },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (item) => (
        <Select onValueChange={(value) => handleAction(value, item)}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="view">View Details</SelectItem>
            <SelectItem value="edit">Edit</SelectItem>
            <SelectItem value="download">Download PDF</SelectItem>
            <SelectItem value="approve">Approve</SelectItem>
            <SelectItem value="reject">Reject</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Requests</h1>
          <p className="text-muted-foreground mt-1">
            Manage all service requests {currentUser?.location && `for ${currentUser.location}`}
          </p>
        </div>
        <Link href="/dashboard/requests/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Request
          </Button>
        </Link>
      </div>

      {/* Sortable Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
          <CardDescription>Sortable and searchable request list</CardDescription>
        </CardHeader>
        <CardContent>
          <SortableTable
            data={filteredRequests}
            columns={columns}
            searchKeys={["id", "title", "requestedBy", "department", "location"]}
            searchPlaceholder="Search requests..."
            emptyMessage="No requests found"
          />
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{filteredRequests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {filteredRequests.filter((r) => r.status.includes("Pending")).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {filteredRequests.filter((r) => r.status === "Approved" || r.status === "Completed").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {filteredRequests.filter((r) => r.status === "In Progress").length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
