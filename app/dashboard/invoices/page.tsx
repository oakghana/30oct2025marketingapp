"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Loader2 } from "lucide-react"
import Link from "next/link"
import { SortableTable, type Column } from "@/components/ui/sortable-table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface Invoice {
  id: number
  invoice_number: string
  client_id: number
  total_amount: number
  status: string
  due_date: string
  created_at: string
  estimate_id: number
  client?: {
    name: string
  }
  estimate?: {
    estimate_number: string
  }
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/invoices")
      const data = await response.json()

      if (data.success) {
        setInvoices(data.invoices || [])
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      console.error("Error fetching invoices:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to load invoices",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<
      string,
      { variant: "default" | "secondary" | "destructive" | "outline"; className: string }
    > = {
      paid: { variant: "default", className: "bg-green-600" },
      sent: { variant: "secondary", className: "bg-blue-600" },
      partially_paid: { variant: "outline", className: "bg-yellow-600" },
      draft: { variant: "destructive", className: "bg-gray-600" },
    }
    const config = variants[status] || { variant: "outline" as const, className: "" }
    return (
      <Badge variant={config.variant} className={config.className}>
        {status.toUpperCase().replace("_", " ")}
      </Badge>
    )
  }

  const handleAction = (action: string, item: Invoice) => {
    switch (action) {
      case "payment":
        toast({ title: "Make Payment", description: `Recording payment for ${item.invoice_number}` })
        break
      case "vat":
        toast({ title: "Generating Invoice", description: `Invoice with VAT for ${item.invoice_number}` })
        break
      case "no-vat":
        toast({ title: "Generating Invoice", description: `Invoice without VAT for ${item.invoice_number}` })
        break
      case "disc-5":
        toast({ title: "Printing", description: `5% discount invoice for ${item.invoice_number}` })
        break
      case "disc-10":
        toast({ title: "Printing", description: `10% discount invoice for ${item.invoice_number}` })
        break
      case "disc-com":
        toast({ title: "Printing", description: `Commission 10% invoice for ${item.invoice_number}` })
        break
      case "clean":
        toast({ title: "Clean Entry", description: `Cleaning entry for ${item.invoice_number}` })
        break
      case "delete":
        if (confirm(`Are you sure you want to delete ${item.invoice_number}?`)) {
          toast({ title: "Deleted", description: `${item.invoice_number} has been deleted` })
        }
        break
    }
  }

  const columns: Column<Invoice>[] = [
    {
      key: "created_at",
      label: "INVOICE DATE",
      sortable: true,
      render: (item) => new Date(item.created_at).toLocaleDateString(),
    },
    {
      key: "client",
      label: "CLIENT",
      sortable: true,
      render: (item) => item.client?.name || "N/A",
    },
    {
      key: "total_amount",
      label: "MARKETING TOTAL",
      sortable: true,
      render: (item) => `GHS ${item.total_amount?.toLocaleString() || "0"}`,
    },
    {
      key: "discount",
      label: "DISCOUNTED?",
      sortable: false,
      render: () => "NO",
    },
    {
      key: "disc_percent",
      label: "DISC%",
      sortable: false,
      render: () => "",
    },
    {
      key: "estimate",
      label: "JCR NO",
      sortable: true,
      render: (item) => item.estimate?.estimate_number || "",
    },
    {
      key: "status",
      label: "STATUS",
      sortable: true,
      render: (item) => getStatusBadge(item.status),
    },
    {
      key: "actions",
      label: "Take Action",
      sortable: false,
      render: (item) => (
        <Select onValueChange={(value) => handleAction(value, item)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Select Action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="payment">Make Payment</SelectItem>
            <SelectItem value="vat">Invoice With VAT</SelectItem>
            <SelectItem value="no-vat">Invoice Without VAT</SelectItem>
            <SelectItem value="disc-5">Print 5% Disc</SelectItem>
            <SelectItem value="disc-10">Print 10% Disc</SelectItem>
            <SelectItem value="disc-com">Print Com-10%</SelectItem>
            <SelectItem value="clean">Clean Entry</SelectItem>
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
          <p className="text-muted-foreground">Loading invoices...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">List of All Invoices Raised</h1>
          <p className="text-muted-foreground mt-1">Manage all invoices raised</p>
        </div>
        <Link href="/dashboard/invoices/raise">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Raise Invoice
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Invoice List</CardTitle>
          <CardDescription>Showing {invoices.length} invoices</CardDescription>
        </CardHeader>
        <CardContent>
          <SortableTable
            data={invoices}
            columns={columns}
            searchKeys={["invoice_number", "client.name"]}
            searchPlaceholder="Search invoices..."
            emptyMessage="No invoices found"
          />
        </CardContent>
      </Card>
    </div>
  )
}
