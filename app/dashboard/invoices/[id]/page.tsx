"use client"

import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { mockInvoices } from "@/lib/mock-data"
import { ArrowLeft, Download, Edit, Printer } from "lucide-react"
import { generateInvoicePDF } from "@/lib/invoice-pdf"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

export default function ViewInvoicePage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const invoiceId = params.id as string

  const invoice = mockInvoices.find((inv) => inv.id === invoiceId)

  if (!invoice) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">Invoice Not Found</h2>
            <p className="text-gray-600 mb-6">The invoice you're looking for doesn't exist.</p>
            <Button onClick={() => router.push("/dashboard/invoices/all")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Invoices
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handlePrint = () => {
    generateInvoicePDF(invoice)
    toast({ title: "Generating PDF", description: "Your invoice PDF is being generated" })
  }

  const subtotalAfterDiscount = invoice.subtotal - (invoice.subtotal * invoice.discount) / 100
  const nhil = subtotalAfterDiscount * 0.025
  const getfl = subtotalAfterDiscount * 0.025
  const covid = subtotalAfterDiscount * 0.01
  const vat = subtotalAfterDiscount * 0.15

  return (
    <div className="p-6 space-y-6">
      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => router.push("/dashboard/invoices/all")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Invoices
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard/invoices/${invoiceId}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Invoice
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button onClick={handlePrint}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Invoice Preview */}
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Image src="/images/qcc-logo.png" alt="QCC Logo" width={80} height={80} className="rounded-full" />
            </div>
            <h1 className="text-xl font-bold">QUALITY CONTROL COMPANY LIMITED</h1>
            <h2 className="text-xl font-bold">(COCOBOD)</h2>
            <p className="text-sm mt-2">P.O BOX M54</p>
            <p className="text-sm">ACCRA</p>
            <p className="text-sm">www.qccgh.com/info@qccgh.com/GA-105-8378/+233-571-461-114</p>
          </div>

          <h3 className="text-2xl font-bold text-center mb-6 underline">INVOICE</h3>

          {/* Customer Info */}
          <div className="mb-6">
            <p className="font-bold">CUSTOMER : {invoice.clientName}</p>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold">Invoice Number</span>
                <span>{invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Invoice Date</span>
                <span>{invoice.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Customer Number</span>
                <span>{invoice.customerNumber || ""}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold">Terms of Payment</span>
                <span>{invoice.termsOfPayment || "Cheque"}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Sales Person</span>
                <span>{invoice.createdBy}</span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <table className="w-full border-collapse mb-6 text-sm">
            <thead>
              <tr className="border-t border-b border-black">
                <th className="text-left py-2 px-2 border-r border-black">JCR No.</th>
                <th className="text-left py-2 px-2 border-r border-black">Description/Comments</th>
                <th className="text-right py-2 px-2 border-r border-black">Application Rate</th>
                <th className="text-right py-2 px-2 border-r border-black">Rate Per Unit</th>
                <th className="text-right py-2 px-2">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lineItems.map((item, index) => (
                <tr key={index} className="border-b border-black">
                  <td className="py-2 px-2 border-r border-black">{invoice.jcrNumber}</td>
                  <td className="py-2 px-2 border-r border-black">{item.description}</td>
                  <td className="text-right py-2 px-2 border-r border-black">{item.quantity}</td>
                  <td className="text-right py-2 px-2 border-r border-black">{item.unitPrice.toFixed(2)}</td>
                  <td className="text-right py-2 px-2">{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="text-sm mb-4">Comments: {invoice.comments || "14 days credit"}</p>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-1/2 space-y-2 text-sm">
              <div className="flex justify-between py-1">
                <span>TOTAL</span>
                <span>{invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>DISCOUNT ({invoice.discount}%)</span>
                <span>{((invoice.subtotal * invoice.discount) / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span></span>
                <span>{subtotalAfterDiscount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>(A) TAX EXCLUSIVE TOTAL</span>
                <span>{nhil.toFixed(5)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>(B) NHIL (2.5%)</span>
                <span>{nhil.toFixed(5)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>(C) GETFL (2.5%)</span>
                <span>{getfl.toFixed(5)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>(D) COVID-19 (1%)</span>
                <span>{covid.toFixed(3)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>(A+B+C+D)</span>
                <span>{(nhil + nhil + getfl + covid).toFixed(5)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>VAT (15%)</span>
                <span>{vat.toFixed(5)}</span>
              </div>
              <div className="flex justify-between py-2 border-t-2 border-black font-bold text-base">
                <span>TOTAL TAX INCLUSIVE</span>
                <span>{invoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-12 mb-8">
            <div>
              <p className="text-sm">CHECKED BY: ........................</p>
            </div>
            <div>
              <p className="text-sm">APPROVED BY: ........................</p>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-sm italic mb-4">
            Please, in all payments, quote the Invoice Number above as your reference.
          </p>

          <p className="text-right text-xs text-gray-600">
            {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} /{" "}
            {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
