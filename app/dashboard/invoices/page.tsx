"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import Link from "next/link"
import { SortableTable, type Column } from "@/components/ui/sortable-table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface Invoice {
  id: string
  invoice_number: string
  client_name: string
  location: string
  total_amount: number
  discount: number
  jcr_number: string
  status: string
  created_at: string
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    async function fetchInvoices() {
      try {
        const response = await fetch("/api/invoices")
        if (response.ok) {
          const data = await response.json()
          setInvoices(data.invoices || [])
        }
      } catch (error) {
        console.error("Error fetching invoices:", error)
        toast({
          title: "Error",
          description: "Failed to load invoices",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchInvoices()
  }, [toast])

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      paid: "default",
      sent: "secondary",
      partially_paid: "outline",
      draft: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{status.toUpperCase()}</Badge>
  }

  const handleAction = (action: string, item: Invoice) => {
    switch (action) {
      case "view":
        toast({ title: "Opening invoice", description: `Viewing ${item.invoice_number}` })
        break
      case "edit":
        toast({ title: "Opening editor", description: `Editing ${item.invoice_number}` })
        break
      case "download":
        toast({ title: "Downloading", description: `Downloading ${item.invoice_number}` })
        break
      case "send":
        toast({ title: "Sending invoice", description: `Sending ${item.invoice_number} to client` })
        break
      case "payment":
        toast({ title: "Recording payment", description: `Opening payment form for ${item.invoice_number}` })
        break
    }
  }

  const columns: Column<Invoice>[] = [
    {
      key: "created_at",
      label: "Invoice Date",
      sortable: true,
      render: (item) => new Date(item.created_at).toLocaleDateString(),
    },
    { key: "invoice_number", label: "Invoice No.", sortable: true },
    { key: "client_name", label: "Client", sortable: true },
    { key: "location", label: "Location", sortable: true },
    {
      key: "total_amount",
      label: "Amount",
      sortable: true,
      render: (item) => `GHS ${item.total_amount.toLocaleString()}`,
    },
    {
      key: "discount",
      label: "Discount %",
      sortable: true,
      render: (item) => (item.discount > 0 ? `${item.discount}%` : "-"),
    },
    { key: "jcr_number", label: "JCR No.", sortable: true },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (item) => getStatusBadge(item.status),
    },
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
            <SelectItem value="view">View Invoice</SelectItem>
            <SelectItem value="edit">Edit Invoice</SelectItem>
            <SelectItem value="download">Download PDF</SelectItem>
            <SelectItem value="send">Send to Client</SelectItem>
            <SelectItem value="payment">Record Payment</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  ]

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading invoices...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">All Invoices</h1>
          <p className="text-muted-foreground mt-1">Manage all invoices</p>
        </div>
        <Link href="/dashboard/invoices/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Raise Invoice
          </Button>
        </Link>
      </div>

      {/* Sortable Table */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>Sortable and searchable invoice list with role-based access</CardDescription>
        </CardHeader>
        <CardContent>
          <SortableTable
            data={invoices}
            columns={columns}
            searchKeys={["invoice_number", "client_name", "jcr_number", "location"]}
            searchPlaceholder="Search invoices..."
            emptyMessage="No invoices found"
          />
        </CardContent>
      </Card>
    </div>
  )
}
