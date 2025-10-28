"use client""use client"



import type React from "react"import type React from "react"

import { useState, useEffect, useMemo } from "react"import { useState, useEffect } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"import { Card, CardContent } from "@/components/ui/card"

import { Button } from "@/components/ui/button"import { Button } from "@/components/ui/button"

import { Input } from "@/components/ui/input"import { Input } from "@/components/ui/input"

import { Label } from "@/components/ui/label"import { Label } from "@/components/ui/label"

import { Textarea } from "@/components/ui/textarea"import { Textarea } from "@/components/ui/textarea"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { Badge } from "@/components/ui/badge"import { useAuth } from "@/lib/auth-context"

import { Separator } from "@/components/ui/separator"import { useRouter, useSearchParams } from "next/navigation"

import { useAuth } from "@/lib/auth-context"import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react"

import { useRouter, useSearchParams } from "next/navigation"import { useToast } from "@/hooks/use-toast"

import {

  ArrowLeft,interface LineItem {

  Plus,  against: string

  Trash2,  jcrNo: string

  Loader2,  chemical: string

  MapPin,  uom: string

  Building2,  quantity: string

  FileText,  rate: string

  Calendar,}

  User,

  Search,interface Estimate {

  Filter,  id: number

  CheckCircle2,  estimate_number: string

  AlertCircle,  jcr_number: string

} from "lucide-react"  client_name: string

import { useToast } from "@/hooks/use-toast"  discount_percentage: number

  commission_rate: number

interface LineItem {  total_amount: number

  id: string  created_at: string

  against: string  status: string

  jcrNo: string  sent_to_accounts: boolean

  chemical: string  chemicals_used: any[]

  uom: string}

  quantity: string

  rate: stringexport default function RaiseInvoicePage() {

}  const router = useRouter()

  const searchParams = useSearchParams()

interface Estimate {  const estimateId = searchParams.get("estimateId")

  id: number  const { user } = useAuth()

  estimate_number: string  const { toast } = useToast()

  jcr_number: string

  client_id: number  const [estimates, setEstimates] = useState<Estimate[]>([])

  client_name: string  const [loading, setLoading] = useState(true)

  client_email: string  const [selectedEstimate, setSelectedEstimate] = useState<Estimate | null>(null)

  client_phone: string  const [searchTerm, setSearchTerm] = useState("")

  discount_percentage: number  const [entriesPerPage, setEntriesPerPage] = useState("10")

  commission_rate: number

  total_amount: number  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0])

  created_at: string  const [termsOfPayment, setTermsOfPayment] = useState("")

  status: string  const [customerNumber, setCustomerNumber] = useState("")

  sent_to_accounts: boolean  const [comments, setComments] = useState("")

  chemicals_used: any[]

  location_id: string  const [lineItems, setLineItems] = useState<LineItem[]>([])

  location_name: string

  location_region: string  useEffect(() => {

  location_type: string    fetchEstimates()

  request_number: string  }, [])

  service_type: string

  created_by_name: string  const fetchEstimates = async () => {

}    try {

      const res = await fetch("/api/pest-control-estimates")

interface ApiResponse {      const data = await res.json()

  success: boolean

  data: Estimate[]      if (data.success) {

  userRole: string        // Filter estimates that are sent to accounts and not yet invoiced

  isHeadOffice: boolean        const availableEstimates = (data.data || []).filter(

  userLocation: string          (e: Estimate) => e.sent_to_accounts && e.status !== "invoiced",

}        )

        setEstimates(availableEstimates)

export default function RaiseInvoicePage() {

  const router = useRouter()        // If estimateId is provided, select that estimate

  const searchParams = useSearchParams()        if (estimateId) {

  const estimateId = searchParams.get("estimateId")          const estimate = availableEstimates.find((e: Estimate) => e.id.toString() === estimateId)

  const { user } = useAuth()          if (estimate) {

  const { toast } = useToast()            selectEstimate(estimate)

          }

  const [estimates, setEstimates] = useState<Estimate[]>([])        }

  const [loading, setLoading] = useState(true)      }

  const [submitting, setSubmitting] = useState(false)    } catch (error) {

  const [selectedEstimate, setSelectedEstimate] = useState<Estimate | null>(null)      console.error("[v0] Error fetching estimates:", error)

  const [searchTerm, setSearchTerm] = useState("")      toast({

  const [locationFilter, setLocationFilter] = useState("all")        title: "Error",

  const [entriesPerPage, setEntriesPerPage] = useState("10")        description: "Failed to load estimates",

  const [isHeadOffice, setIsHeadOffice] = useState(false)        variant: "destructive",

      })

  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0])    } finally {

  const [termsOfPayment, setTermsOfPayment] = useState("Net 30")      setLoading(false)

  const [customerNumber, setCustomerNumber] = useState("")    }

  const [comments, setComments] = useState("")  }



  const [lineItems, setLineItems] = useState<LineItem[]>([])  const selectEstimate = (estimate: Estimate) => {

    setSelectedEstimate(estimate)

  useEffect(() => {

    fetchEstimates()    // Parse chemicals_used if it's a JSON string

  }, [])    const chemicals =

      typeof estimate.chemicals_used === "string" ? JSON.parse(estimate.chemicals_used) : estimate.chemicals_used || []

  useEffect(() => {

    if (estimateId && estimates.length > 0) {    // Map chemicals to line items

      const estimate = estimates.find((e: Estimate) => e.id.toString() === estimateId)    const items = chemicals.map((chem: any) => ({

      if (estimate) {      against: chem.service_type || chem.against || "",

        selectEstimate(estimate)      jcrNo: estimate.jcr_number || "",

      }      chemical: chem.name || chem.chemical || "",

    }      uom: chem.unit || chem.uom || "",

  }, [estimateId, estimates])      quantity: chem.quantity?.toString() || "",

      rate: chem.rate?.toString() || "",

  const fetchEstimates = async () => {    }))

    try {

      const res = await fetch("/api/pest-control-estimates")    setLineItems(

      const data: ApiResponse = await res.json()      items.length > 0

        ? items

      if (data.success) {        : [

        setEstimates(data.data || [])            {

        setIsHeadOffice(data.isHeadOffice || false)              against: "",

        console.log(`[v0] Loaded ${data.data.length} estimates. Head Office: ${data.isHeadOffice}`)              jcrNo: estimate.jcr_number || "",

      } else {              chemical: "",

        throw new Error("Failed to fetch estimates")              uom: "",

      }              quantity: "",

    } catch (error) {              rate: "",

      console.error("[v0] Error fetching estimates:", error)            },

      toast({          ],

        title: "Error",    )

        description: "Failed to load estimates",  }

        variant: "destructive",

      })  const addLineItem = () => {

    } finally {    setLineItems([

      setLoading(false)      ...lineItems,

    }      {

  }        against: "",

        jcrNo: selectedEstimate?.jcr_number || "",

  const selectEstimate = (estimate: Estimate) => {        chemical: "",

    setSelectedEstimate(estimate)        uom: "",

        quantity: "",

    // Parse chemicals_used        rate: "",

    const chemicals =      },

      typeof estimate.chemicals_used === "string" ? JSON.parse(estimate.chemicals_used) : estimate.chemicals_used || []    ])

  }

    // Map to line items with unique IDs

    const items = chemicals.map((chem: any, index: number) => ({  const removeLineItem = (index: number) => {

      id: `line-${Date.now()}-${index}`,    setLineItems(lineItems.filter((_, i) => i !== index))

      against: chem.service_type || chem.against || "",  }

      jcrNo: estimate.jcr_number || "",

      chemical: chem.name || chem.chemical || "",  const updateLineItem = (index: number, field: keyof LineItem, value: string) => {

      uom: chem.unit || chem.uom || "",    const updated = [...lineItems]

      quantity: chem.quantity?.toString() || "",    updated[index][field] = value

      rate: chem.rate?.toString() || "",    setLineItems(updated)

    }))  }



    setLineItems(  const handleSubmit = async (e: React.FormEvent) => {

      items.length > 0    e.preventDefault()

        ? items

        : [    if (!selectedEstimate) return

            {

              id: `line-${Date.now()}-0`,    try {

              against: "",      // Create invoice

              jcrNo: estimate.jcr_number || "",      const invoiceData = {

              chemical: "",        estimate_id: selectedEstimate.id,

              uom: "",        client_id: null, // Will need to map client_name to client_id

              quantity: "",        invoice_number: `INV-${Date.now()}`,

              rate: "",        total_amount: selectedEstimate.total_amount,

            },        status: "draft",

          ],        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],

    )        created_by: user?.id,

  }      }



  const addLineItem = () => {      const res = await fetch("/api/invoices", {

    setLineItems([        method: "POST",

      ...lineItems,        headers: { "Content-Type": "application/json" },

      {        body: JSON.stringify(invoiceData),

        id: `line-${Date.now()}`,      })

        against: "",

        jcrNo: selectedEstimate?.jcr_number || "",      const data = await res.json()

        chemical: "",

        uom: "",      if (data.success) {

        quantity: "",        toast({

        rate: "",          title: "Invoice Raised Successfully",

      },          description: `Invoice for ${selectedEstimate.client_name} has been created`,

    ])        })

  }        router.push("/dashboard/invoices")

      } else {

  const removeLineItem = (id: string) => {        throw new Error(data.error)

    if (lineItems.length === 1) {      }

      toast({    } catch (error: any) {

        title: "Cannot Remove",      toast({

        description: "At least one line item is required",        title: "Error",

        variant: "destructive",        description: error.message || "Failed to create invoice",

      })        variant: "destructive",

      return      })

    }    }

    setLineItems(lineItems.filter((item) => item.id !== id))  }

  }

  if (loading) {

  const updateLineItem = (id: string, field: keyof LineItem, value: string) => {    return (

    setLineItems(lineItems.map((item) => (item.id === id ? { ...item, [field]: value } : item)))      <div className="p-6 flex items-center justify-center min-h-[400px]">

  }        <div className="text-center">

          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />

  const calculateTotal = useMemo(() => {          <p className="text-muted-foreground">Loading estimates...</p>

    const subtotal = lineItems.reduce((sum, item) => {        </div>

      const qty = parseFloat(item.quantity) || 0      </div>

      const rate = parseFloat(item.rate) || 0    )

      return sum + qty * rate  }

    }, 0)

  if (!selectedEstimate) {

    const discountAmount = (subtotal * (selectedEstimate?.discount_percentage || 0)) / 100    const filteredEstimates = estimates.filter((estimate) =>

    const afterDiscount = subtotal - discountAmount      estimate.client_name.toLowerCase().includes(searchTerm.toLowerCase()),

    const commissionAmount = (afterDiscount * (selectedEstimate?.commission_rate || 0)) / 100    )



    return {    return (

      subtotal,      <div className="p-6 space-y-6">

      discountAmount,        <div className="bg-white rounded-lg shadow-sm border border-gray-200">

      commissionAmount,          <div className="p-6 border-b border-gray-200">

      total: afterDiscount + commissionAmount,            <h1 className="text-2xl font-normal text-gray-600">

    }              Raise Your Invoice on the Updated JCR Estimate Here [ **PLEASE SELECT THE RIGHT JCR DATA]

  }, [lineItems, selectedEstimate])            </h1>

          </div>

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault()          <div className="p-6">

            <div className="mb-6">

    if (!selectedEstimate) return              <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent">

                Estimates With JCR From Marketing Department

    // Validation              </Button>

    const hasEmptyFields = lineItems.some(            </div>

      (item) => !item.chemical || !item.quantity || !item.rate || !item.uom,

    )            <div className="flex items-center justify-between mb-4">

    if (hasEmptyFields) {              <div className="flex items-center gap-2">

      toast({                <span className="text-sm text-gray-600">Show</span>

        title: "Validation Error",                <Select value={entriesPerPage} onValueChange={setEntriesPerPage}>

        description: "Please fill in all required fields (Chemical, Quantity, Rate, UOM)",                  <SelectTrigger className="w-20">

        variant: "destructive",                    <SelectValue />

      })                  </SelectTrigger>

      return                  <SelectContent>

    }                    <SelectItem value="10">10</SelectItem>

                    <SelectItem value="25">25</SelectItem>

    setSubmitting(true)                    <SelectItem value="50">50</SelectItem>

                    <SelectItem value="100">100</SelectItem>

    try {                  </SelectContent>

      // Prepare line items data                </Select>

      const invoiceLineItems = lineItems.map((item) => ({                <span className="text-sm text-gray-600">entries</span>

        jcrNumber: item.jcrNo,              </div>

        description: `${item.against} - ${item.chemical}`,

        chemical: item.chemical,              <div className="flex items-center gap-2">

        uom: item.uom,                <span className="text-sm text-gray-600">Search:</span>

        quantity: parseFloat(item.quantity),                <Input

        rate: parseFloat(item.rate),                  type="text"

        amount: parseFloat(item.quantity) * parseFloat(item.rate),                  value={searchTerm}

      }))                  onChange={(e) => setSearchTerm(e.target.value)}

                  className="w-64"

      const invoiceData = {                  placeholder="Search estimates..."

        estimate_id: selectedEstimate.id,                />

        client_id: selectedEstimate.client_id,              </div>

        invoice_number: `INV-${Date.now()}`,            </div>

        invoice_date: invoiceDate,

        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],            <div className="border border-gray-200 rounded-lg overflow-hidden">

        terms_of_payment: termsOfPayment,              <Table>

        customer_number: customerNumber || null,                <TableHeader>

        comments: comments || null,                  <TableRow className="bg-gray-50">

        subtotal: calculateTotal.subtotal,                    <TableHead className="font-semibold text-gray-700">S/N</TableHead>

        discount_percentage: selectedEstimate.discount_percentage,                    <TableHead className="font-semibold text-gray-700">JCR No.</TableHead>

        discount_amount: calculateTotal.discountAmount,                    <TableHead className="font-semibold text-gray-700">ESTIMATE_ID</TableHead>

        commission_percentage: selectedEstimate.commission_rate,                    <TableHead className="font-semibold text-gray-700">DISC</TableHead>

        commission_amount: calculateTotal.commissionAmount,                    <TableHead className="font-semibold text-gray-700">COMM</TableHead>

        total_amount: calculateTotal.total,                    <TableHead className="font-semibold text-gray-700">CLIENT</TableHead>

        line_items: invoiceLineItems,                    <TableHead className="font-semibold text-gray-700">ESTIMATE AND COMPLETION DATE</TableHead>

        status: "draft",                    <TableHead className="font-semibold text-gray-700">Take Action</TableHead>

        location_id: selectedEstimate.location_id,                  </TableRow>

        prepared_by: user?.id,                </TableHeader>

      }                <TableBody>

                  {filteredEstimates.length === 0 ? (

      const res = await fetch("/api/invoices", {                    <TableRow>

        method: "POST",                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">

        headers: { "Content-Type": "application/json" },                        No estimates available for invoicing

        body: JSON.stringify(invoiceData),                      </TableCell>

      })                    </TableRow>

                  ) : (

      const data = await res.json()                    filteredEstimates.map((estimate, index) => (

                      <TableRow key={estimate.id} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>

      if (data.success || res.ok) {                        <TableCell className="text-gray-700">{index + 1}</TableCell>

        toast({                        <TableCell className="text-gray-700">{estimate.jcr_number || "NO"}</TableCell>

          title: "Invoice Created Successfully",                        <TableCell className="text-gray-700">{estimate.estimate_number}</TableCell>

          description: `Invoice ${invoiceData.invoice_number} for ${selectedEstimate.client_name} has been created`,                        <TableCell className="text-gray-700">

        })                          {estimate.discount_percentage === 0 ? "NO" : `${estimate.discount_percentage}%`}

        router.push("/dashboard/invoices")                        </TableCell>

      } else {                        <TableCell className="text-gray-700">{estimate.commission_rate}%</TableCell>

        throw new Error(data.error || "Failed to create invoice")                        <TableCell className="text-gray-700">{estimate.client_name}</TableCell>

      }                        <TableCell className="text-gray-700">

    } catch (error: any) {                          GHS {estimate.total_amount?.toFixed(2)} & Request Completed on{" "}

      console.error("[v0] Error creating invoice:", error)                          {new Date(estimate.created_at).toLocaleDateString()}

      toast({                        </TableCell>

        title: "Error",                        <TableCell>

        description: error.message || "Failed to create invoice",                          <Button variant="outline" size="sm" onClick={() => selectEstimate(estimate)}>

        variant: "destructive",                            RAISE AN INVOICE

      })                          </Button>

    } finally {                        </TableCell>

      setSubmitting(false)                      </TableRow>

    }                    ))

  }                  )}

                </TableBody>

  // Filter and search logic              </Table>

  const filteredEstimates = useMemo(() => {            </div>

    return estimates.filter((estimate) => {

      const matchesSearch =            <div className="mt-4 flex items-center justify-between text-sm text-gray-600">

        estimate.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||              <div>

        estimate.estimate_number.toLowerCase().includes(searchTerm.toLowerCase()) ||                Showing 1 to {Math.min(Number.parseInt(entriesPerPage), filteredEstimates.length)} of{" "}

        estimate.jcr_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||                {filteredEstimates.length} entries

        ""              </div>

            </div>

      const matchesLocation = locationFilter === "all" || estimate.location_name === locationFilter          </div>

        </div>

      return matchesSearch && matchesLocation      </div>

    })    )

  }, [estimates, searchTerm, locationFilter])  }



  // Unique locations for filter  return (

  const locations = useMemo(() => {    <div className="space-y-6 p-6">

    return Array.from(new Set(estimates.map((e) => e.location_name))).sort()      <div className="flex items-center gap-4">

  }, [estimates])        <Button variant="outline" size="sm" onClick={() => setSelectedEstimate(null)}>

          <ArrowLeft className="h-4 w-4 mr-2" />

  if (loading) {          Back to Estimates

    return (        </Button>

      <div className="p-6 flex items-center justify-center min-h-[400px]">        <div>

        <div className="text-center">          <h1 className="text-xl font-normal text-gray-600">

          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />            Add JCR Data For Payment request with ID: [ {selectedEstimate.estimate_number}] For{" "}

          <p className="text-muted-foreground">Loading estimates...</p>            {selectedEstimate.client_name}

        </div>          </h1>

      </div>        </div>

    )      </div>

  }

      <form onSubmit={handleSubmit}>

  if (!selectedEstimate) {        <Card>

    return (          <CardContent className="p-6 space-y-6">

      <div className="p-6 space-y-6">            <div className="bg-gray-100 p-3 rounded">

        {/* Header */}              <h2 className="text-base font-medium text-gray-700">{selectedEstimate.client_name}</h2>

        <div className="flex items-center justify-between">            </div>

          <div>

            <h1 className="text-3xl font-bold text-gray-900">Raise Invoice</h1>            <div className="grid grid-cols-2 gap-4">

            <p className="text-gray-600 mt-1">Select a JCR estimate from Marketing to create an invoice</p>              <div>

          </div>                <Label className="text-sm text-gray-600">PERCENTAGE OF DISCOUNT APPLIED BY MARKETING</Label>

          {isHeadOffice && (                <Input

            <Badge variant="outline" className="text-blue-700 border-blue-300 bg-blue-50 px-4 py-2">                  value={selectedEstimate.discount_percentage === 0 ? "NO" : `${selectedEstimate.discount_percentage}%`}

              <Building2 className="h-4 w-4 mr-2" />                  disabled

              Head Office - All Locations                  className="bg-gray-100 text-gray-600"

            </Badge>                />

          )}              </div>

        </div>              <div>

                <Label className="text-sm text-gray-600">PERCENTAGE OF COMMISSION APPLIED BY MARKETING?</Label>

        {/* Filters */}                <Input value={`${selectedEstimate.commission_rate}%`} disabled className="bg-gray-100 text-gray-600" />

        <Card>              </div>

          <CardContent className="pt-6">            </div>

            <div className="flex flex-col sm:flex-row gap-4">

              <div className="flex-1 relative">            <div className="space-y-4">

                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />              <div className="flex items-center justify-between">

                <Input                <Label className="text-base font-medium">Service Items</Label>

                  placeholder="Search by client, estimate number, or JCR number..."                <Button type="button" onClick={addLineItem} size="sm" variant="outline">

                  value={searchTerm}                  <Plus className="h-4 w-4 mr-2" />

                  onChange={(e) => setSearchTerm(e.target.value)}                  Add Row

                  className="pl-10"                </Button>

                />              </div>

              </div>

              {isHeadOffice && locations.length > 0 && (              <div className="overflow-x-auto border rounded">

                <div className="sm:w-64">                <table className="w-full border-collapse text-sm">

                  <Select value={locationFilter} onValueChange={setLocationFilter}>                  <thead>

                    <SelectTrigger>                    <tr className="bg-gray-50 border-b">

                      <Filter className="h-4 w-4 mr-2" />                      <th className="border-r p-2 text-left font-semibold text-gray-700">Against</th>

                      <SelectValue placeholder="Filter by location" />                      <th className="border-r p-2 text-left font-semibold text-gray-700">JCR No</th>

                    </SelectTrigger>                      <th className="border-r p-2 text-left font-semibold text-gray-700">CHEMICAL</th>

                    <SelectContent>                      <th className="border-r p-2 text-left font-semibold text-gray-700">UOM</th>

                      <SelectItem value="all">All Locations</SelectItem>                      <th className="border-r p-2 text-left font-semibold text-gray-700">QUANTITY</th>

                      {locations.map((location) => (                      <th className="border-r p-2 text-left font-semibold text-gray-700">RATES</th>

                        <SelectItem key={location} value={location}>                      <th className="p-2 text-center font-semibold text-gray-700">Action</th>

                          {location}                    </tr>

                        </SelectItem>                  </thead>

                      ))}                  <tbody>

                    </SelectContent>                    {lineItems.map((item, index) => (

                  </Select>                      <tr key={index} className="border-b">

                </div>                        <td className="border-r p-1">

              )}                          <Input

              <div className="sm:w-32">                            value={item.against}

                <Select value={entriesPerPage} onValueChange={setEntriesPerPage}>                            onChange={(e) => updateLineItem(index, "against", e.target.value)}

                  <SelectTrigger>                            className="border-0 rounded-none h-9 text-sm"

                    <SelectValue />                            placeholder="Enter AGAINST What"

                  </SelectTrigger>                          />

                  <SelectContent>                        </td>

                    <SelectItem value="10">10 rows</SelectItem>                        <td className="border-r p-1">

                    <SelectItem value="25">25 rows</SelectItem>                          <Input

                    <SelectItem value="50">50 rows</SelectItem>                            value={item.jcrNo}

                    <SelectItem value="100">100 rows</SelectItem>                            onChange={(e) => updateLineItem(index, "jcrNo", e.target.value)}

                  </SelectContent>                            className="border-0 rounded-none h-9 text-sm"

                </Select>                            placeholder="Enter jcr numb"

              </div>                          />

            </div>                        </td>

          </CardContent>                        <td className="border-r p-1">

        </Card>                          <Input

                            value={item.chemical}

        {/* Results Summary */}                            onChange={(e) => updateLineItem(index, "chemical", e.target.value)}

        <div className="flex items-center justify-between text-sm text-gray-600">                            className="border-0 rounded-none h-9 text-sm"

          <div>                            placeholder="Enter Chemical"

            Showing <span className="font-semibold">{filteredEstimates.length}</span> of{" "}                          />

            <span className="font-semibold">{estimates.length}</span> estimates                        </td>

          </div>                        <td className="border-r p-1">

        </div>                          <Input

                            value={item.uom}

        {/* Estimates Table */}                            onChange={(e) => updateLineItem(index, "uom", e.target.value)}

        <Card>                            className="border-0 rounded-none h-9 text-sm"

          <div className="overflow-x-auto">                            placeholder="Enter Unit Of M"

            <Table>                          />

              <TableHeader>                        </td>

                <TableRow className="bg-gray-50">                        <td className="border-r p-1">

                  <TableHead className="font-semibold">S/N</TableHead>                          <Input

                  {isHeadOffice && <TableHead className="font-semibold">Location</TableHead>}                            value={item.quantity}

                  <TableHead className="font-semibold">JCR No.</TableHead>                            onChange={(e) => updateLineItem(index, "quantity", e.target.value)}

                  <TableHead className="font-semibold">Estimate ID</TableHead>                            className="border-0 rounded-none h-9 text-sm"

                  <TableHead className="font-semibold">Client</TableHead>                            placeholder="Enter Unit Of Measure"

                  <TableHead className="font-semibold">Service</TableHead>                          />

                  <TableHead className="font-semibold">Discount</TableHead>                        </td>

                  <TableHead className="font-semibold">Commission</TableHead>                        <td className="border-r p-1">

                  <TableHead className="font-semibold">Amount</TableHead>                          <Input

                  <TableHead className="font-semibold">Date</TableHead>                            value={item.rate}

                  <TableHead className="font-semibold text-center">Action</TableHead>                            onChange={(e) => updateLineItem(index, "rate", e.target.value)}

                </TableRow>                            className="border-0 rounded-none h-9 text-sm"

              </TableHeader>                            placeholder="Enter Unit Rate"

              <TableBody>                          />

                {filteredEstimates.length === 0 ? (                        </td>

                  <TableRow>                        <td className="p-1 text-center">

                    <TableCell colSpan={isHeadOffice ? 11 : 10} className="text-center py-12">                          <Button type="button" variant="ghost" size="sm" onClick={() => removeLineItem(index)}>

                      <div className="flex flex-col items-center justify-center text-gray-500">                            <Trash2 className="h-4 w-4 text-red-600" />

                        <FileText className="h-12 w-12 mb-3 text-gray-300" />                          </Button>

                        <p className="font-medium">No estimates available</p>                        </td>

                        <p className="text-sm">Approved estimates from Marketing will appear here</p>                      </tr>

                      </div>                    ))}

                    </TableCell>                  </tbody>

                  </TableRow>                </table>

                ) : (              </div>

                  filteredEstimates.slice(0, parseInt(entriesPerPage)).map((estimate, index) => (            </div>

                    <TableRow key={estimate.id} className="hover:bg-gray-50">

                      <TableCell className="font-medium">{index + 1}</TableCell>            <div className="grid grid-cols-2 gap-4">

                      {isHeadOffice && (              <div>

                        <TableCell>                <Label className="text-sm">Invoice Date</Label>

                          <Badge variant="outline" className="font-normal">                <Input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} required />

                            <MapPin className="h-3 w-3 mr-1" />              </div>

                            {estimate.location_name}              <div>

                          </Badge>                <Label className="text-sm">Terms Of Payment</Label>

                          {estimate.location_region && (                <Input

                            <div className="text-xs text-gray-500 mt-1">{estimate.location_region}</div>                  value={termsOfPayment}

                          )}                  onChange={(e) => setTermsOfPayment(e.target.value)}

                        </TableCell>                  placeholder="Enter terms of payment"

                      )}                  required

                      <TableCell>                />

                        <span className="font-mono text-sm">{estimate.jcr_number || "N/A"}</span>              </div>

                      </TableCell>            </div>

                      <TableCell>

                        <span className="font-mono text-sm">{estimate.estimate_number}</span>            <div>

                      </TableCell>              <Label className="text-sm">Customer Number</Label>

                      <TableCell>              <Input

                        <div className="max-w-[200px]">                value={customerNumber}

                          <p className="font-medium truncate">{estimate.client_name}</p>                onChange={(e) => setCustomerNumber(e.target.value)}

                          <p className="text-xs text-gray-500 truncate">{estimate.client_email}</p>                placeholder="Enter customers number"

                        </div>              />

                      </TableCell>            </div>

                      <TableCell>

                        <span className="text-sm">{estimate.service_type || "Pest Control"}</span>            <div>

                      </TableCell>              <Label className="text-sm">Comments</Label>

                      <TableCell>              <Textarea

                        <Badge variant={estimate.discount_percentage > 0 ? "default" : "secondary"}>                value={comments}

                          {estimate.discount_percentage > 0 ? `${estimate.discount_percentage}%` : "None"}                onChange={(e) => setComments(e.target.value)}

                        </Badge>                placeholder="Enter your comments here"

                      </TableCell>                rows={3}

                      <TableCell>              />

                        <Badge variant="secondary">{estimate.commission_rate}%</Badge>            </div>

                      </TableCell>

                      <TableCell>            <div className="flex justify-end">

                        <span className="font-semibold text-green-700">              <Button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-8">

                          GHS {estimate.total_amount?.toFixed(2) || "0.00"}                Raise Invoice for {selectedEstimate.estimate_number}

                        </span>              </Button>

                      </TableCell>            </div>

                      <TableCell>          </CardContent>

                        <div className="flex items-center text-sm text-gray-600">        </Card>

                          <Calendar className="h-3 w-3 mr-1" />      </form>

                          {new Date(estimate.created_at).toLocaleDateString()}    </div>

                        </div>  )

                      </TableCell>}

                      <TableCell className="text-center">
                        <Button
                          onClick={() => selectEstimate(estimate)}
                          size="sm"
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          Raise Invoice
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    )
  }

  // Invoice Form View
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => setSelectedEstimate(null)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Estimates
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Create Invoice from JCR Estimate</h1>
          <p className="text-gray-600 mt-1">
            Estimate: <span className="font-mono font-medium">{selectedEstimate.estimate_number}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Client & Marketing Info (Read-Only) */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
            <CardTitle className="flex items-center text-lg">
              <User className="h-5 w-5 mr-2" />
              Client Information (From Marketing)
            </CardTitle>
            <CardDescription>Pre-filled by Marketing Department - Read Only</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-semibold text-gray-600 uppercase">Client Name</Label>
                <Input
                  value={selectedEstimate.client_name}
                  disabled
                  className="bg-gray-50 font-medium mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-600 uppercase">Email</Label>
                <Input
                  value={selectedEstimate.client_email || "N/A"}
                  disabled
                  className="bg-gray-50 mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-600 uppercase">Phone</Label>
                <Input
                  value={selectedEstimate.client_phone || "N/A"}
                  disabled
                  className="bg-gray-50 mt-1"
                />
              </div>
            </div>

            {isHeadOffice && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                <div>
                  <Label className="text-xs font-semibold text-gray-600 uppercase">Location</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-sm">
                      <MapPin className="h-3 w-3 mr-1" />
                      {selectedEstimate.location_name}
                    </Badge>
                    {selectedEstimate.location_type !== "head_office" && (
                      <Badge variant="secondary" className="text-xs">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Regional Location
                      </Badge>
                    )}
                  </div>
                  {selectedEstimate.location_region && (
                    <p className="text-sm text-gray-600 mt-1">Region: {selectedEstimate.location_region}</p>
                  )}
                </div>
                <div>
                  <Label className="text-xs font-semibold text-gray-600 uppercase">Created By</Label>
                  <Input
                    value={selectedEstimate.created_by_name}
                    disabled
                    className="bg-gray-50 mt-1"
                  />
                </div>
              </div>
            )}

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-semibold text-gray-600 uppercase">JCR Number</Label>
                <Input
                  value={selectedEstimate.jcr_number || "N/A"}
                  disabled
                  className="bg-gray-50 font-mono mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-600 uppercase">Discount Applied</Label>
                <Input
                  value={selectedEstimate.discount_percentage > 0 ? `${selectedEstimate.discount_percentage}%` : "No Discount"}
                  disabled
                  className="bg-gray-50 mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-600 uppercase">Commission Rate</Label>
                <Input
                  value={`${selectedEstimate.commission_rate}%`}
                  disabled
                  className="bg-gray-50 mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Line Items (Editable for Accounts) */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center text-lg">
                  <FileText className="h-5 w-5 mr-2" />
                  Invoice Line Items (Editable by Accounts)
                </CardTitle>
                <CardDescription>Update chemicals, quantities, and rates as needed</CardDescription>
              </div>
              <Button type="button" onClick={addLineItem} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-1" />
                Add Line
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-[180px]">Against (Service)</TableHead>
                    <TableHead className="w-[120px]">JCR No.</TableHead>
                    <TableHead className="w-[200px]">Chemical Name *</TableHead>
                    <TableHead className="w-[100px]">UOM *</TableHead>
                    <TableHead className="w-[100px]">Quantity *</TableHead>
                    <TableHead className="w-[120px]">Rate (GHS) *</TableHead>
                    <TableHead className="w-[120px] text-right">Amount</TableHead>
                    <TableHead className="w-[80px]">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lineItems.map((item) => {
                    const amount = (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0)
                    return (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Input
                            value={item.against}
                            onChange={(e) => updateLineItem(item.id, "against", e.target.value)}
                            placeholder="Service type"
                            className="h-9"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={item.jcrNo}
                            disabled
                            className="h-9 bg-gray-50 font-mono text-xs"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={item.chemical}
                            onChange={(e) => updateLineItem(item.id, "chemical", e.target.value)}
                            placeholder="Chemical name"
                            className="h-9"
                            required
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={item.uom}
                            onChange={(e) => updateLineItem(item.id, "uom", e.target.value)}
                            placeholder="L, Kg, etc."
                            className="h-9"
                            required
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => updateLineItem(item.id, "quantity", e.target.value)}
                            placeholder="0.00"
                            className="h-9"
                            required
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.rate}
                            onChange={(e) => updateLineItem(item.id, "rate", e.target.value)}
                            placeholder="0.00"
                            className="h-9"
                            required
                          />
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          GHS {amount.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeLineItem(item.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Totals */}
            <div className="mt-6 flex justify-end">
              <div className="w-80 space-y-2 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold">GHS {calculateTotal.subtotal.toFixed(2)}</span>
                </div>
                {selectedEstimate.discount_percentage > 0 && (
                  <div className="flex justify-between text-sm text-orange-600">
                    <span>Discount ({selectedEstimate.discount_percentage}%):</span>
                    <span>- GHS {calculateTotal.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {selectedEstimate.commission_rate > 0 && (
                  <div className="flex justify-between text-sm text-blue-600">
                    <span>Commission ({selectedEstimate.commission_rate}%):</span>
                    <span>+ GHS {calculateTotal.commissionAmount.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-green-700">GHS {calculateTotal.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invoice Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Calendar className="h-5 w-5 mr-2" />
              Invoice Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="invoiceDate">Invoice Date *</Label>
                <Input
                  id="invoiceDate"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="termsOfPayment">Terms of Payment *</Label>
                <Select value={termsOfPayment} onValueChange={setTermsOfPayment}>
                  <SelectTrigger id="termsOfPayment" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Immediate">Immediate</SelectItem>
                    <SelectItem value="Net 7">Net 7 Days</SelectItem>
                    <SelectItem value="Net 15">Net 15 Days</SelectItem>
                    <SelectItem value="Net 30">Net 30 Days</SelectItem>
                    <SelectItem value="Net 60">Net 60 Days</SelectItem>
                    <SelectItem value="Net 90">Net 90 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="customerNumber">Customer Number (Optional)</Label>
              <Input
                id="customerNumber"
                value={customerNumber}
                onChange={(e) => setCustomerNumber(e.target.value)}
                placeholder="Customer reference number"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="comments">Comments / Special Instructions (Optional)</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Add any special notes or instructions for this invoice..."
                rows={4}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="outline" onClick={() => setSelectedEstimate(null)}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="bg-purple-600 hover:bg-purple-700 min-w-[200px]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Invoice...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Create Invoice
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
