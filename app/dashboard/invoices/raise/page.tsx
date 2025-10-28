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
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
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
  id: string
  estimate_number: string
  jcr_number: string
  client_name: string
  client_email: string
  client_phone: string
  discount_percentage: number
  commission_rate: number
  total_amount: number
  status: string
  created_at: string
  chemicals_used: any[]
  location_name: string
  created_by_name: string
}

export default function RaiseInvoicePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const estimateId = searchParams.get("estimateId")
  const { toast } = useToast()

  const [availableEstimates, setAvailableEstimates] = useState<Estimate[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEstimate, setSelectedEstimate] = useState<Estimate | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [entriesPerPage, setEntriesPerPage] = useState("10")

  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0])
  const [termsOfPayment, setTermsOfPayment] = useState("")
  const [customerNumber, setCustomerNumber] = useState("")
  const [comments, setComments] = useState("")

  const [lineItems, setLineItems] = useState<LineItem[]>([])

  // Fetch live estimates from API
  useEffect(() => {
    const fetchEstimates = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/pest-control-estimates")
        const result = await response.json()
        
        if (result.success) {
          setAvailableEstimates(result.data || [])
          
          // If estimateId is provided, select that estimate
          if (estimateId) {
            const estimate = result.data.find((e: Estimate) => e.id === estimateId)
            if (estimate) {
              setSelectedEstimate(estimate)
              // Parse chemicals_used to line items
              if (estimate.chemicals_used && Array.isArray(estimate.chemicals_used)) {
                setLineItems(
                  estimate.chemicals_used.map((item: any) => ({
                    against: item.against || "",
                    jcrNo: estimate.jcr_number || "",
                    chemical: item.chemical_name || item.chemical || "",
                    uom: item.unit || item.uom || "",
                    quantity: item.quantity?.toString() || "",
                    rate: item.rate?.toString() || item.unit_cost?.toString() || "",
                  }))
                )
              }
            }
          }
        } else {
          toast({
            title: "Error",
            description: "Failed to fetch estimates",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Error fetching estimates:", error)
        toast({
          title: "Error",
          description: "Failed to fetch estimates",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchEstimates()
  }, [estimateId, toast])

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        against: "",
        jcrNo: "",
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

    if (!selectedEstimate) {
      toast({
        title: "Error",
        description: "No estimate selected",
        variant: "destructive",
      })
      return
    }

    try {
      // Create invoice via API
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          estimate_id: selectedEstimate.id,
          estimate_number: selectedEstimate.estimate_number,
          invoice_date: invoiceDate,
          terms_of_payment: termsOfPayment,
          customer_number: customerNumber,
          comments: comments,
          line_items: lineItems,
          client_name: selectedEstimate.client_name,
          client_email: selectedEstimate.client_email,
          client_phone: selectedEstimate.client_phone,
          discount_percentage: selectedEstimate.discount_percentage,
          commission_rate: selectedEstimate.commission_rate,
          total_amount: selectedEstimate.total_amount,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Invoice Raised Successfully",
          description: `Invoice for ${selectedEstimate.client_name} has been created`,
        })
        router.push("/dashboard/invoices/all")
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create invoice",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error creating invoice:", error)
      toast({
        title: "Error",
        description: "Failed to create invoice",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-gray-500">Loading estimates...</div>
      </div>
    )
  }

  if (!selectedEstimate) {
    const filteredEstimates = availableEstimates.filter((estimate) =>
      estimate.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      estimate.estimate_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      estimate.jcr_number?.toLowerCase().includes(searchTerm.toLowerCase())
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
                          GHS {estimate.total_amount.toFixed(2)} - {new Date(estimate.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedEstimate(estimate)
                              // Parse chemicals_used to line items
                              if (estimate.chemicals_used && Array.isArray(estimate.chemicals_used)) {
                                setLineItems(
                                  estimate.chemicals_used.map((item: any) => ({
                                    against: item.against || "",
                                    jcrNo: estimate.jcr_number || "",
                                    chemical: item.chemical_name || item.chemical || "",
                                    uom: item.unit || item.uom || "",
                                    quantity: item.quantity?.toString() || "",
                                    rate: item.rate?.toString() || item.unit_cost?.toString() || "",
                                  }))
                                )
                              }
                            }}
                          >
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
                    {lineItems.map((item, index) => {
                      const chemicalsUsedLength = selectedEstimate.chemicals_used?.length || 0
                      const isMarketingRow = index < chemicalsUsedLength
                      return (
                        <tr key={index} className="border-b">
                          <td className="border-r p-1">
                            <Input
                              value={item.against}
                              onChange={(e) => updateLineItem(index, "against", e.target.value)}
                              disabled={isMarketingRow}
                              className={`border-0 rounded-none h-9 text-sm ${isMarketingRow ? "bg-gray-100 text-gray-600" : ""}`}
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
                              disabled={isMarketingRow}
                              className={`border-0 rounded-none h-9 text-sm ${isMarketingRow ? "bg-gray-100 text-gray-600" : ""}`}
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
                              disabled={isMarketingRow}
                              className={`border-0 rounded-none h-9 text-sm ${isMarketingRow ? "bg-gray-100 text-gray-600" : ""}`}
                              placeholder="Enter Unit Rate"
                            />
                          </td>
                          <td className="p-1 text-center">
                            {!isMarketingRow && (
                              <Button type="button" variant="ghost" size="sm" onClick={() => removeLineItem(index)}>
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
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
