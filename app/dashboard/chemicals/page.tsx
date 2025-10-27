"use client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { SortableTable, type Column } from "@/components/ui/sortable-table"
import { mockChemicals } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { generatePDF } from "@/lib/pdf-generator"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export default function ChemicalsPage() {
  const { toast } = useToast()
  const router = useRouter()

  const handleAction = (action: string, item: (typeof mockChemicals)[0]) => {
    switch (action) {
      case "inactive":
        toast({ title: "Status updated", description: `${item.name} marked as inactive` })
        break
      case "edit":
        router.push(`/dashboard/chemicals/${item.id}/edit`)
        break
      case "delete":
        if (confirm(`Are you sure you want to delete ${item.name}?`)) {
          toast({ title: "Chemical deleted", description: `${item.name} has been removed` })
        }
        break
      case "download":
        generatePDF({
          title: "Chemical Details",
          subtitle: `Chemical ID: ${item.chemicalId}`,
          date: new Date().toLocaleDateString(),
          data: [item],
          columns: [
            { key: "chemicalId", label: "Chemical ID" },
            { key: "name", label: "Name" },
            { key: "unit", label: "Unit" },
            { key: "rate", label: "Rate" },
            { key: "status", label: "Status" },
            { key: "updatedAt", label: "Updated At" },
            { key: "updatedByName", label: "Updated By" },
          ],
        })
        break
    }
  }

  const columns: Column<(typeof mockChemicals)[0]>[] = [
    { key: "chemicalId", label: "Chemical ID", sortable: true },
    { key: "name", label: "Chemical Name", sortable: true },
    { key: "unit", label: "Unit", sortable: true },
    {
      key: "rate",
      label: "Rate",
      sortable: true,
      render: (item) => `GHS ${item.rate.toFixed(2)}`,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (item) => (
        <Badge
          variant={item.status === "active" ? "default" : "secondary"}
          className={item.status === "active" ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"}
        >
          {item.status.toUpperCase()}
        </Badge>
      ),
    },
    { key: "updatedAt", label: "Date Updated", sortable: true },
    { key: "updatedByName", label: "Updated By", sortable: true },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (item) => (
        <Select onValueChange={(value) => handleAction(value, item)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Select Action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="inactive">Make Inactive</SelectItem>
            <SelectItem value="edit">Edit Chemical</SelectItem>
            <SelectItem value="download">Download PDF</SelectItem>
            <SelectItem value="delete" className="text-red-600">
              Delete
            </SelectItem>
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
          <h1 className="text-3xl font-bold text-foreground">Manage Registered Chemicals</h1>
          <p className="text-muted-foreground mt-1">View and manage all registered chemicals</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Chemical
        </Button>
      </div>

      {/* Sortable Table */}
      <Card>
        <CardHeader>
          <CardTitle>QCC's Registered Chemicals</CardTitle>
          <CardDescription>Sortable and searchable chemical list</CardDescription>
        </CardHeader>
        <CardContent>
          <SortableTable
            data={mockChemicals}
            columns={columns}
            searchKeys={["chemicalId", "name", "unit", "updatedByName"]}
            searchPlaceholder="Search chemicals..."
            emptyMessage="No chemicals found"
          />
        </CardContent>
      </Card>
    </div>
  )
}
