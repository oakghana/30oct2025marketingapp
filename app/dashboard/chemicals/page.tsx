"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Loader2 } from "lucide-react"
import { SortableTable, type Column } from "@/components/ui/sortable-table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface Chemical {
  id: number
  name: string
  unit: string
  rate: number
  status: string
  category: string
  description: string
  created_at: string
  updated_at: string
}

export default function ChemicalsPage() {
  const { toast } = useToast()
  const [chemicals, setChemicals] = useState<Chemical[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChemicals()
  }, [])

  const fetchChemicals = async () => {
    try {
      const res = await fetch("/api/chemicals")
      const data = await res.json()

      if (data.success) {
        setChemicals(data.chemicals || [])
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      console.error("[v0] Error fetching chemicals:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to load chemicals",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (action: string, item: Chemical) => {
    switch (action) {
      case "inactive":
        try {
          const res = await fetch("/api/chemicals", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item.id, status: "inactive" }),
          })
          const data = await res.json()
          if (data.success) {
            toast({ title: "Status updated", description: `${item.name} marked as inactive` })
            fetchChemicals()
          }
        } catch (error) {
          toast({ title: "Error", description: "Failed to update status", variant: "destructive" })
        }
        break
      case "active":
        try {
          const res = await fetch("/api/chemicals", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item.id, status: "active" }),
          })
          const data = await res.json()
          if (data.success) {
            toast({ title: "Status updated", description: `${item.name} marked as active` })
            fetchChemicals()
          }
        } catch (error) {
          toast({ title: "Error", description: "Failed to update status", variant: "destructive" })
        }
        break
      case "edit":
        toast({ title: "Edit Chemical", description: `Editing ${item.name}` })
        break
      case "delete":
        if (confirm(`Are you sure you want to delete ${item.name}?`)) {
          try {
            const res = await fetch(`/api/chemicals?id=${item.id}`, { method: "DELETE" })
            const data = await res.json()
            if (data.success) {
              toast({ title: "Chemical deleted", description: `${item.name} has been removed` })
              fetchChemicals()
            }
          } catch (error) {
            toast({ title: "Error", description: "Failed to delete chemical", variant: "destructive" })
          }
        }
        break
    }
  }

  const columns: Column<Chemical>[] = [
    { key: "name", label: "Name Of Chemical", sortable: true },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (item) => (
        <Badge
          variant={item.status === "active" ? "default" : "secondary"}
          className={item.status === "active" ? "bg-green-600" : "bg-red-600"}
        >
          {item.status.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: "updated_at",
      label: "Date Updated",
      sortable: true,
      render: (item) => new Date(item.updated_at).toLocaleString(),
    },
    { key: "category", label: "Category", sortable: true },
    {
      key: "rate",
      label: "Rate (GHS)",
      sortable: true,
      render: (item) => `GHS ${item.rate.toFixed(2)}`,
    },
    { key: "unit", label: "Unit", sortable: true },
    {
      key: "actions",
      label: "Action",
      sortable: false,
      render: (item) => (
        <Select onValueChange={(value) => handleAction(value, item)}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Select Action" />
          </SelectTrigger>
          <SelectContent>
            {item.status === "active" ? (
              <SelectItem value="inactive">Make Inactive</SelectItem>
            ) : (
              <SelectItem value="active">Make Active</SelectItem>
            )}
            <SelectItem value="edit">Edit Chemical</SelectItem>
            <SelectItem value="delete" className="text-red-600">
              Delete
            </SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading chemicals...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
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

      <Card>
        <CardHeader>
          <CardTitle>QCC's Registered Chemicals</CardTitle>
          <CardDescription>Showing {chemicals.length} registered chemicals</CardDescription>
        </CardHeader>
        <CardContent>
          <SortableTable
            data={chemicals}
            columns={columns}
            searchKeys={["name", "category", "unit"]}
            searchPlaceholder="Search chemicals..."
            emptyMessage="No chemicals found"
          />
        </CardContent>
      </Card>
    </div>
  )
}
