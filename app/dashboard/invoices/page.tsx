"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import Link from "next/link"
import { SortableTable, type Column } from "@/components/ui/sortable-table"
import { getCurrentUser } from "@/lib/mock-auth"
import { filterDataByRole } from "@/lib/role-permissions"
import { mockInvoices } from "@/lib/mock-data"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { generatePDF } from "@/lib/pdf-generator"
import { useToast } from "@/hooks/use-toast"

export default function InvoicesPage() {
  const currentUser = getCurrentUser()
  const { toast } = useToast()

  const filteredInvoices = filterDataByRole(
    mockInvoices,
    currentUser?.role || "client",
    currentUser?.location,
    currentUser?.id,
    currentUser?.location,
  )

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      paid: "default",
      sent: "secondary",
      partially_paid: "outline",
      draft: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{status.toUpperCase()}</Badge>
  }

  const handleAction = (action: string, item: (typeof mockInvoices)[0]) => {
    switch (action) {
      case "view":
        toast({ title: "Opening invoice", description: `Viewing ${item.invoiceNumber}` })
        break
      case "edit":
        toast({ title: "Opening editor", description: `Editing ${item.invoiceNumber}` })
        break
      case "download":
        generatePDF({
          title: "Invoice",
          subtitle: `Invoice No: ${item.invoiceNumber}`,
          date: new Date().toLocaleDateString(),
          data: [item],
          columns: [
            { key: "invoiceNumber", label: "Invoice No." },
            { key: "clientName", label: "Client" },
            { key: "jcrNumber", label: "JCR No." },
            { key: "amount", label: "Amount" },
            { key: "discount", label: "Discount %" },
            { key: "status", label: "Status" },
            { key: "date", label: "Date" },
          ],
          summary: {
            Subtotal: `GHS ${item.amount.toLocaleString()}`,
            Discount: `${item.discount}%`,
            Total: `GHS ${(item.amount * (1 - item.discount / 100)).toLocaleString()}`,
          },
        })
        break
      case "send":
        toast({ title: "Sending invoice", description: `Sending ${item.invoiceNumber} to client` })
        break
      case "payment":
        toast({ title: "Recording payment", description: `Opening payment form for ${item.invoiceNumber}` })
        break
    }
  }

  const columns: Column<(typeof mockInvoices)[0]>[] = [
    { key: "date", label: "Invoice Date", sortable: true },
    { key: "invoiceNumber", label: "Invoice No.", sortable: true },
    { key: "clientName", label: "Client", sortable: true },
    { key: "location", label: "Location", sortable: true },
    {
      key: "amount",
      label: "Amount",
      sortable: true,
      render: (item) => `GHS ${item.amount.toLocaleString()}`,
    },
    {
      key: "discount",
      label: "Discount %",
      sortable: true,
      render: (item) => (item.discount > 0 ? `${item.discount}%` : "-"),
    },
    { key: "jcrNumber", label: "JCR No.", sortable: true },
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">All Invoices</h1>
          <p className="text-muted-foreground mt-1">
            Manage all invoices {currentUser?.location && `for ${currentUser.location}`}
          </p>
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
            data={filteredInvoices}
            columns={columns}
            searchKeys={["invoiceNumber", "clientName", "jcrNumber", "location"]}
            searchPlaceholder="Search invoices..."
            emptyMessage="No invoices found"
          />
        </CardContent>
      </Card>
    </div>
  )
}
