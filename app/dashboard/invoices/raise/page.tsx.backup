"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/lib/auth-context"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface LineItem {
  against: string
  jcrNo: string
  chemical: string
  uom: string
  quantity: string
  rate: string
}

interface Estimate {
  id: number
  estimate_number: string
  jcr_number: string
  client_name: string
  discount_percentage: number
  commission_rate: number
  total_amount: number
  created_at: string
  status: string
  sent_to_accounts: boolean
  chemicals_used: any[]
}

export default function RaiseInvoicePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const estimateId = searchParams.get("estimateId")
  const { user } = useAuth()
  const { toast } = useToast()

  const [estimates, setEstimates] = useState<Estimate[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEstimate, setSelectedEstimate] = useState<Estimate | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [entriesPerPage, setEntriesPerPage] = useState("10")

  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0])
  const [termsOfPayment, setTermsOfPayment] = useState("")
  const [customerNumber, setCustomerNumber] = useState("")
  const [comments, setComments] = useState("")

  const [lineItems, setLineItems] = useState<LineItem[]>([])

  useEffect(() => {
    fetchEstimates()
  }, [])

  const fetchEstimates = async () => {
    try {
      const res = await fetch("/api/pest-control-estimates")
      const data = await res.json()

      if (data.success) {
        // Filter estimates that are sent to accounts and not yet invoiced
        const availableEstimates = (data.data || []).filter(
          (e: Estimate) => e.sent_to_accounts && e.status !== "invoiced",
        )
        setEstimates(availableEstimates)

        // If estimateId is provided, select that estimate
        if (estimateId) {
          const estimate = availableEstimates.find((e: Estimate) => e.id.toString() === estimateId)
          if (estimate) {
            selectEstimate(estimate)
          }
        }
      }
    } catch (error) {
      console.error("[v0] Error fetching estimates:", error)
      toast({
        title: "Error",
        description: "Failed to load estimates",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const selectEstimate = (estimate: Estimate) => {
    setSelectedEstimate(estimate)

    // Parse chemicals_used if it's a JSON string
    const chemicals =
      typeof estimate.chemicals_used === "string" ? JSON.parse(estimate.chemicals_used) : estimate.chemicals_used || []

    // Map chemicals to line items
    const items = chemicals.map((chem: any) => ({
      against: chem.service_type || chem.against || "",
      jcrNo: estimate.jcr_number || "",
      chemical: chem.name || chem.chemical || "",
      uom: chem.unit || chem.uom || "",
      quantity: chem.quantity?.toString() || "",
      rate: chem.rate?.toString() || "",
    }))

    setLineItems(
      items.length > 0
        ? items
        : [
            {
              against: "",
              jcrNo: estimate.jcr_number || "",
              chemical: "",
              uom: "",
              quantity: "",
              rate: "",
            },
          ],
    )
  }

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        against: "",
        jcrNo: selectedEstimate?.jcr_number || "",
        chemical: "",
        uom: "",
        quantity: "",
        rate: "",
      },
    ])
  }

  const removeLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index))
  }

  const updateLineItem = (index: number, field: keyof LineItem, value: string) => {
    const updated = [...lineItems]
    updated[index][field] = value
    setLineItems(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedEstimate) return

    try {
      // Create invoice
      const invoiceData = {
        estimate_id: selectedEstimate.id,
        client_id: null, // Will need to map client_name to client_id
        invoice_number: `INV-${Date.now()}`,
        total_amount: selectedEstimate.total_amount,
        status: "draft",
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        created_by: user?.id,
      }

      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoiceData),
      })

      const data = await res.json()

      if (data.success) {
        toast({
          title: "Invoice Raised Successfully",
          description: `Invoice for ${selectedEstimate.client_name} has been created`,
        })
        router.push("/dashboard/invoices")
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create invoice",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading estimates...</p>
        </div>
      </div>
    )
  }

  if (!selectedEstimate) {
    const filteredEstimates = estimates.filter((estimate) =>
      estimate.client_name.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    return (
      <div className="p-6 space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-normal text-gray-600">
              Raise Your Invoice on the Updated JCR Estimate Here [ **PLEASE SELECT THE RIGHT JCR DATA]
            </h1>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent">
                Estimates With JCR From Marketing Department
              </Button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show</span>
                <Select value={entriesPerPage} onValueChange={setEntriesPerPage}>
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
                <span className="text-sm text-gray-600">entries</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Search:</span>
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                  placeholder="Search estimates..."
                />
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold text-gray-700">S/N</TableHead>
                    <TableHead className="font-semibold text-gray-700">JCR No.</TableHead>
                    <TableHead className="font-semibold text-gray-700">ESTIMATE_ID</TableHead>
                    <TableHead className="font-semibold text-gray-700">DISC</TableHead>
                    <TableHead className="font-semibold text-gray-700">COMM</TableHead>
                    <TableHead className="font-semibold text-gray-700">CLIENT</TableHead>
                    <TableHead className="font-semibold text-gray-700">ESTIMATE AND COMPLETION DATE</TableHead>
                    <TableHead className="font-semibold text-gray-700">Take Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEstimates.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                        No estimates available for invoicing
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredEstimates.map((estimate, index) => (
                      <TableRow key={estimate.id} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                        <TableCell className="text-gray-700">{index + 1}</TableCell>
                        <TableCell className="text-gray-700">{estimate.jcr_number || "NO"}</TableCell>
                        <TableCell className="text-gray-700">{estimate.estimate_number}</TableCell>
                        <TableCell className="text-gray-700">
                          {estimate.discount_percentage === 0 ? "NO" : `${estimate.discount_percentage}%`}
                        </TableCell>
                        <TableCell className="text-gray-700">{estimate.commission_rate}%</TableCell>
                        <TableCell className="text-gray-700">{estimate.client_name}</TableCell>
                        <TableCell className="text-gray-700">
                          GHS {estimate.total_amount?.toFixed(2)} & Request Completed on{" "}
                          {new Date(estimate.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" onClick={() => selectEstimate(estimate)}>
                            RAISE AN INVOICE
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
              <div>
                Showing 1 to {Math.min(Number.parseInt(entriesPerPage), filteredEstimates.length)} of{" "}
                {filteredEstimates.length} entries
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => setSelectedEstimate(null)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Estimates
        </Button>
        <div>
          <h1 className="text-xl font-normal text-gray-600">
            Add JCR Data For Payment request with ID: [ {selectedEstimate.estimate_number}] For{" "}
            {selectedEstimate.client_name}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="bg-gray-100 p-3 rounded">
              <h2 className="text-base font-medium text-gray-700">{selectedEstimate.client_name}</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-gray-600">PERCENTAGE OF DISCOUNT APPLIED BY MARKETING</Label>
                <Input
                  value={selectedEstimate.discount_percentage === 0 ? "NO" : `${selectedEstimate.discount_percentage}%`}
                  disabled
                  className="bg-gray-100 text-gray-600"
                />
              </div>
              <div>
                <Label className="text-sm text-gray-600">PERCENTAGE OF COMMISSION APPLIED BY MARKETING?</Label>
                <Input value={`${selectedEstimate.commission_rate}%`} disabled className="bg-gray-100 text-gray-600" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Service Items</Label>
                <Button type="button" onClick={addLineItem} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Row
                </Button>
              </div>

              <div className="overflow-x-auto border rounded">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="border-r p-2 text-left font-semibold text-gray-700">Against</th>
                      <th className="border-r p-2 text-left font-semibold text-gray-700">JCR No</th>
                      <th className="border-r p-2 text-left font-semibold text-gray-700">CHEMICAL</th>
                      <th className="border-r p-2 text-left font-semibold text-gray-700">UOM</th>
                      <th className="border-r p-2 text-left font-semibold text-gray-700">QUANTITY</th>
                      <th className="border-r p-2 text-left font-semibold text-gray-700">RATES</th>
                      <th className="p-2 text-center font-semibold text-gray-700">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item, index) => (
                      <tr key={index} className="border-b">
                        <td className="border-r p-1">
                          <Input
                            value={item.against}
                            onChange={(e) => updateLineItem(index, "against", e.target.value)}
                            className="border-0 rounded-none h-9 text-sm"
                            placeholder="Enter AGAINST What"
                          />
                        </td>
                        <td className="border-r p-1">
                          <Input
                            value={item.jcrNo}
                            onChange={(e) => updateLineItem(index, "jcrNo", e.target.value)}
                            className="border-0 rounded-none h-9 text-sm"
                            placeholder="Enter jcr numb"
                          />
                        </td>
                        <td className="border-r p-1">
                          <Input
                            value={item.chemical}
                            onChange={(e) => updateLineItem(index, "chemical", e.target.value)}
                            className="border-0 rounded-none h-9 text-sm"
                            placeholder="Enter Chemical"
                          />
                        </td>
                        <td className="border-r p-1">
                          <Input
                            value={item.uom}
                            onChange={(e) => updateLineItem(index, "uom", e.target.value)}
                            className="border-0 rounded-none h-9 text-sm"
                            placeholder="Enter Unit Of M"
                          />
                        </td>
                        <td className="border-r p-1">
                          <Input
                            value={item.quantity}
                            onChange={(e) => updateLineItem(index, "quantity", e.target.value)}
                            className="border-0 rounded-none h-9 text-sm"
                            placeholder="Enter Unit Of Measure"
                          />
                        </td>
                        <td className="border-r p-1">
                          <Input
                            value={item.rate}
                            onChange={(e) => updateLineItem(index, "rate", e.target.value)}
                            className="border-0 rounded-none h-9 text-sm"
                            placeholder="Enter Unit Rate"
                          />
                        </td>
                        <td className="p-1 text-center">
                          <Button type="button" variant="ghost" size="sm" onClick={() => removeLineItem(index)}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm">Invoice Date</Label>
                <Input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} required />
              </div>
              <div>
                <Label className="text-sm">Terms Of Payment</Label>
                <Input
                  value={termsOfPayment}
                  onChange={(e) => setTermsOfPayment(e.target.value)}
                  placeholder="Enter terms of payment"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-sm">Customer Number</Label>
              <Input
                value={customerNumber}
                onChange={(e) => setCustomerNumber(e.target.value)}
                placeholder="Enter customers number"
              />
            </div>

            <div>
              <Label className="text-sm">Comments</Label>
              <Textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Enter your comments here"
                rows={3}
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-8">
                Raise Invoice for {selectedEstimate.estimate_number}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
