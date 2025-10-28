"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Trash2, Save, Send, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

interface ChemicalItem {
  id?: string
  chemical_id: string
  chemical_name: string
  quantity: number
  unit: string
  unit_cost: number
  total_cost: number
  against: string
}

interface PestRequest {
  id: string
  request_number: string
  service_type: string
  client_name: string
  client_email: string
  client_phone: string
  location_id: string
  location_name: string
}

export default function CreateEstimatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pestRequestId = searchParams.get("pestRequestId")
  const estimateId = searchParams.get("estimateId")
  const { toast } = useToast()
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pestRequest, setPestRequest] = useState<PestRequest | null>(null)
  const [chemicals, setChemicals] = useState<any[]>([])
  
  // Estimate fields
  const [jcrNumber, setJcrNumber] = useState("")
  const [discountPercentage, setDiscountPercentage] = useState(0)
  const [commissionRate, setCommissionRate] = useState(0)
  const [notes, setNotes] = useState("")
  const [chemicalItems, setChemicalItems] = useState<ChemicalItem[]>([])

  // Load pest request and chemicals
  useEffect(() => {
    async function loadData() {
      try {
        // Load chemicals list
        const chemResponse = await fetch("/api/chemicals")
        const chemResult = await chemResponse.json()
        if (chemResult.success) {
          setChemicals(chemResult.data || [])
        }

        // Load pest request if creating from pest request
        if (pestRequestId) {
          const reqResponse = await fetch(`/api/pest-requests/${pestRequestId}`)
          const reqResult = await reqResponse.json()
          if (reqResult.success) {
            setPestRequest(reqResult.data)
          }
        }

        // Load existing estimate if editing
        if (estimateId) {
          const estResponse = await fetch(`/api/pest-control-estimates/${estimateId}`)
          const estResult = await estResponse.json()
          if (estResult.success) {
            const estimate = estResult.data
            setJcrNumber(estimate.jcr_number || "")
            setDiscountPercentage(estimate.discount_percentage || 0)
            setCommissionRate(estimate.commission_rate || 0)
            setNotes(estimate.notes || "")
            setChemicalItems(estimate.chemicals_used || [])
          }
        }
      } catch (error) {
        console.error("Error loading data:", error)
        toast({
          title: "Error",
          description: "Failed to load data",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [pestRequestId, estimateId, toast])

  const addChemicalItem = () => {
    setChemicalItems([
      ...chemicalItems,
      {
        chemical_id: "",
        chemical_name: "",
        quantity: 1,
        unit: "litres",
        unit_cost: 0,
        total_cost: 0,
        against: "",
      },
    ])
  }

  const removeChemicalItem = (index: number) => {
    setChemicalItems(chemicalItems.filter((_, i) => i !== index))
  }

  const updateChemicalItem = (index: number, field: keyof ChemicalItem, value: any) => {
    const updated = [...chemicalItems]
    updated[index] = { ...updated[index], [field]: value }

    // Auto-populate chemical details when chemical is selected
    if (field === "chemical_id") {
      const chemical = chemicals.find((c) => c.id === value)
      if (chemical) {
        updated[index].chemical_name = chemical.name
        updated[index].unit = chemical.unit_of_measure || "litres"
        updated[index].unit_cost = chemical.rate || 0
      }
    }

    // Calculate total cost
    if (field === "quantity" || field === "unit_cost") {
      updated[index].total_cost = updated[index].quantity * updated[index].unit_cost
    }

    setChemicalItems(updated)
  }

  const calculateSubtotal = () => {
    return chemicalItems.reduce((sum, item) => sum + item.total_cost, 0)
  }

  const calculateDiscount = () => {
    return calculateSubtotal() * (discountPercentage / 100)
  }

  const calculateCommission = () => {
    return (calculateSubtotal() - calculateDiscount()) * (commissionRate / 100)
  }

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount() + calculateCommission()
  }

  const handleSave = async (sendToAccounts: boolean = false) => {
    // Validation
    if (!jcrNumber.trim()) {
      toast({
        title: "Validation Error",
        description: "JCR Number is required",
        variant: "destructive",
      })
      return
    }

    if (chemicalItems.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please add at least one chemical/service item",
        variant: "destructive",
      })
      return
    }

    // Check all items have required fields
    for (let i = 0; i < chemicalItems.length; i++) {
      const item = chemicalItems[i]
      if (!item.chemical_id || !item.quantity || !item.unit_cost) {
        toast({
          title: "Validation Error",
          description: `Item ${i + 1} is incomplete. Please fill all required fields.`,
          variant: "destructive",
        })
        return
      }
    }

    setSaving(true)
    try {
      const payload = {
        pest_request_id: pestRequestId,
        jcr_number: jcrNumber,
        client_name: pestRequest?.client_name,
        client_email: pestRequest?.client_email,
        client_phone: pestRequest?.client_phone,
        discount_percentage: discountPercentage,
        commission_rate: commissionRate,
        total_cost: calculateTotal(),
        chemicals_used: chemicalItems,
        notes,
        sent_to_accounts: sendToAccounts,
        status: sendToAccounts ? "sent_to_accounts" : "draft",
      }

      const url = estimateId 
        ? `/api/pest-control-estimates/${estimateId}` 
        : "/api/pest-control-estimates"
      
      const method = estimateId ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: sendToAccounts 
            ? "Estimate sent to accounts successfully" 
            : "Estimate saved successfully",
        })
        router.push("/dashboard/estimates")
      } else {
        throw new Error(result.error || "Failed to save estimate")
      }
    } catch (error) {
      console.error("Error saving estimate:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save estimate",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-semibold">
              {estimateId ? "Edit Estimate" : "Create Estimate with JCR"}
            </h1>
            {pestRequest && (
              <p className="text-sm text-muted-foreground">
                For Request: {pestRequest.request_number} - {pestRequest.service_type}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Client Information Card */}
        {pestRequest && (
          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Client Name</Label>
                <p className="font-medium">{pestRequest.client_name}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Email</Label>
                <p className="font-medium">{pestRequest.client_email}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Phone</Label>
                <p className="font-medium">{pestRequest.client_phone}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Location</Label>
                <p className="font-medium">{pestRequest.location_name}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* JCR & Estimate Details */}
        <Card>
          <CardHeader>
            <CardTitle>JCR & Estimate Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="jcrNumber">
                  JCR Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="jcrNumber"
                  value={jcrNumber}
                  onChange={(e) => setJcrNumber(e.target.value)}
                  placeholder="Enter JCR Number"
                  required
                />
              </div>
              <div>
                <Label htmlFor="discount">Discount Percentage (%)</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={discountPercentage}
                  onChange={(e) => setDiscountPercentage(Number.parseFloat(e.target.value) || 0)}
                  placeholder="0.0"
                />
              </div>
              <div>
                <Label htmlFor="commission">Commission Rate (%)</Label>
                <Input
                  id="commission"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number.parseFloat(e.target.value) || 0)}
                  placeholder="0.0"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes / Additional Information</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter any additional notes or special instructions"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Chemical Items */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Chemical / Service Items</CardTitle>
              <Button onClick={addChemicalItem} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {chemicalItems.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No items added yet. Click "Add Item" to get started.</p>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Chemical/Service</TableHead>
                      <TableHead>Against</TableHead>
                      <TableHead className="w-24">Quantity</TableHead>
                      <TableHead className="w-24">Unit</TableHead>
                      <TableHead className="w-32">Unit Cost (GHS)</TableHead>
                      <TableHead className="w-32">Total (GHS)</TableHead>
                      <TableHead className="w-16">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {chemicalItems.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Select
                            value={item.chemical_id}
                            onValueChange={(value) => updateChemicalItem(index, "chemical_id", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select chemical" />
                            </SelectTrigger>
                            <SelectContent>
                              {chemicals.map((chem) => (
                                <SelectItem key={chem.id} value={chem.id}>
                                  {chem.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            value={item.against}
                            onChange={(e) => updateChemicalItem(index, "against", e.target.value)}
                            placeholder="Against what"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => updateChemicalItem(index, "quantity", Number.parseFloat(e.target.value) || 0)}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={item.unit}
                            onChange={(e) => updateChemicalItem(index, "unit", e.target.value)}
                            placeholder="Unit"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unit_cost}
                            onChange={(e) => updateChemicalItem(index, "unit_cost", Number.parseFloat(e.target.value) || 0)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{item.total_cost.toFixed(2)}</div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeChemicalItem(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cost Summary */}
        {chemicalItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Cost Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">GHS {calculateSubtotal().toFixed(2)}</span>
                </div>
                {discountPercentage > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount ({discountPercentage}%):</span>
                    <span>- GHS {calculateDiscount().toFixed(2)}</span>
                  </div>
                )}
                {commissionRate > 0 && (
                  <div className="flex justify-between text-sm text-blue-600">
                    <span>Commission ({commissionRate}%):</span>
                    <span>+ GHS {calculateCommission().toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Total Amount:</span>
                  <span>GHS {calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4">
          <Button variant="outline" onClick={() => router.back()} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={() => handleSave(false)} disabled={saving} variant="secondary">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save as Draft
              </>
            )}
          </Button>
          <Button onClick={() => handleSave(true)} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Send to Accounts
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
