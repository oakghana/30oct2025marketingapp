"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { 
  ArrowLeft, 
  CreditCard,
  DollarSign,
  FileText,
  Calendar,
  Building2,
  AlertCircle
} from "lucide-react"

interface Invoice {
  id: string
  invoice_number: string
  invoice_date: string
  total_amount: number
  paid_amount: number
  status: string
  client: {
    name: string
    email: string
  }
}

export default function MakePaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  
  const invoiceId = searchParams.get("invoiceId")
  
  const [formData, setFormData] = useState({
    amount: "",
    payment_date: new Date().toISOString().split("T")[0],
    payment_method: "",
    reference_number: "",
    notes: "",
  })

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice()
    } else {
      setLoading(false)
    }
  }, [invoiceId])

  const fetchInvoice = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/invoices/${invoiceId}`)
      
      if (!response.ok) {
        throw new Error("Failed to fetch invoice")
      }

      const data = await response.json()
      setInvoice(data.invoice)
      
      // Pre-fill amount with remaining balance
      const remainingBalance = data.invoice.total_amount - (data.invoice.paid_amount || 0)
      setFormData(prev => ({ ...prev, amount: remainingBalance.toFixed(2) }))
    } catch (error) {
      console.error("Error fetching invoice:", error)
      toast({
        title: "Error",
        description: "Failed to load invoice details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!invoiceId) {
      toast({
        title: "Error",
        description: "No invoice selected",
        variant: "destructive",
      })
      return
    }

    // Validation
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      })
      return
    }

    if (!formData.payment_method) {
      toast({
        title: "Validation Error",
        description: "Please select a payment method",
        variant: "destructive",
      })
      return
    }

    if (!formData.payment_date) {
      toast({
        title: "Validation Error",
        description: "Please select a payment date",
        variant: "destructive",
      })
      return
    }

    try {
      setSubmitting(true)

      const paymentData = {
        invoice_id: invoiceId,
        amount: parseFloat(formData.amount),
        payment_date: formData.payment_date,
        payment_method: formData.payment_method,
        reference_number: formData.reference_number || null,
        notes: formData.notes || null,
        created_by: null, // Will be set from auth context in API
      }

      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to record payment")
      }

      toast({
        title: "Success",
        description: "Payment recorded successfully",
      })

      // Redirect to invoice view page
      router.push(`/dashboard/invoices/${invoiceId}`)
    } catch (error: any) {
      console.error("Error recording payment:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to record payment",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading invoice details...</div>
        </div>
      </div>
    )
  }

  if (!invoiceId || !invoice) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-3xl">
        <Card>
          <CardContent className="p-12 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No Invoice Selected</h2>
            <p className="text-muted-foreground mb-6">
              Please select an invoice to record a payment.
            </p>
            <Button onClick={() => router.push("/dashboard/invoices")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go to Invoices
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const remainingBalance = invoice.total_amount - (invoice.paid_amount || 0)

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Record Payment</h1>
        </div>
        <div className="w-20" /> {/* Spacer for centering */}
      </div>

      {/* Invoice Summary Card */}
      <Card className="mb-6 border-2 border-primary/20">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Invoice Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Invoice Number:</span>
                <span className="font-semibold">{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground flex items-center">
                  <Calendar className="mr-1 h-4 w-4" />
                  Invoice Date:
                </span>
                <span className="font-medium">{formatDate(invoice.invoice_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground flex items-center">
                  <Building2 className="mr-1 h-4 w-4" />
                  Client:
                </span>
                <span className="font-medium">{invoice.client.name}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Status:</span>
                <Badge variant={invoice.status === "paid" ? "outline" : "default"}>
                  {invoice.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Amount:</span>
                <span className="font-bold text-lg">{formatCurrency(invoice.total_amount)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Paid Amount:</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(invoice.paid_amount || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t-2">
                <span className="text-sm font-semibold">Remaining Balance:</span>
                <span className="font-bold text-xl text-primary">
                  {formatCurrency(remainingBalance)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Form Card */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
          <CardTitle className="flex items-center">
            <DollarSign className="mr-2 h-5 w-5" />
            Payment Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Payment Amount and Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-semibold">
                  Payment Amount *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  required
                  className="text-lg font-semibold"
                />
                <p className="text-xs text-muted-foreground">
                  Maximum: {formatCurrency(remainingBalance)}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_date" className="text-sm font-semibold">
                  Payment Date *
                </Label>
                <Input
                  id="payment_date"
                  type="date"
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label htmlFor="payment_method" className="text-sm font-semibold">
                Payment Method *
              </Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
                required
              >
                <SelectTrigger id="payment_method">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reference Number */}
            <div className="space-y-2">
              <Label htmlFor="reference_number" className="text-sm font-semibold">
                Reference Number / Transaction ID
              </Label>
              <Input
                id="reference_number"
                type="text"
                value={formData.reference_number}
                onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                placeholder="Enter reference number, cheque number, or transaction ID"
              />
              <p className="text-xs text-muted-foreground">
                Optional: Bank reference, cheque number, or mobile money transaction ID
              </p>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-sm font-semibold">
                Notes / Remarks
              </Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add any additional notes or remarks about this payment"
                rows={4}
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="min-w-[150px]"
              >
                {submitting ? "Recording..." : "Record Payment"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Help Text */}
      <Card className="mt-6 bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="space-y-2 text-sm text-blue-900">
              <p className="font-semibold">Payment Recording Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Payment amount cannot exceed the remaining balance</li>
                <li>Always include a reference number for bank transfers and mobile money</li>
                <li>For partial payments, the invoice status will be updated to "Partially Paid"</li>
                <li>When full payment is recorded, the invoice status will be updated to "Paid"</li>
                <li>Payment date can be backdated if recording a past payment</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
