"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SelectWithAdd } from "@/components/ui/select-with-add"
import { useToast } from "@/hooks/use-toast"

export function BusinessCardForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [department, setDepartment] = useState("")
  const [quantity, setQuantity] = useState("")
  const [cardType, setCardType] = useState("")
  const [urgency, setUrgency] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    toast({
      title: "Request Submitted",
      description: "Your business card request has been submitted for approval.",
    })

    setIsSubmitting(false)
    router.push("/dashboard/requests")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="employee-name">Employee Name</Label>
          <Input id="employee-name" placeholder="e.g., John Mensah" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-title">Job Title</Label>
          <Input id="job-title" placeholder="e.g., Marketing Manager" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <SelectWithAdd
            value={department}
            onValueChange={setDepartment}
            placeholder="Select department"
            options={[
              { value: "marketing", label: "Marketing" },
              { value: "sales", label: "Sales" },
              { value: "operations", label: "Operations" },
              { value: "finance", label: "Finance" },
              { value: "admin", label: "Administration" },
              { value: "hr", label: "Human Resources" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Department Added",
                description: `"${newValue}" has been added to the departments.`,
              })
            }}
            addNewLabel="Add New Department"
            addNewPlaceholder="Enter department name"
            addNewDescription="Add a custom department that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <SelectWithAdd
            value={quantity}
            onValueChange={setQuantity}
            placeholder="Select quantity"
            options={[
              { value: "100", label: "100 cards" },
              { value: "250", label: "250 cards" },
              { value: "500", label: "500 cards" },
              { value: "1000", label: "1000 cards" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Quantity Added",
                description: `"${newValue}" has been added to the quantity options.`,
              })
            }}
            addNewLabel="Add New Quantity"
            addNewPlaceholder="Enter quantity (e.g., 2000 cards)"
            addNewDescription="Add a custom quantity that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input id="phone" type="tel" placeholder="+233 XX XXX XXXX" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" type="email" placeholder="name@qcc.com" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="card-type">Card Type</Label>
          <SelectWithAdd
            value={cardType}
            onValueChange={setCardType}
            placeholder="Select card type"
            options={[
              { value: "standard", label: "Standard (Matte)" },
              { value: "glossy", label: "Glossy Finish" },
              { value: "premium", label: "Premium (Textured)" },
              { value: "embossed", label: "Embossed" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Card Type Added",
                description: `"${newValue}" has been added to the card types.`,
              })
            }}
            addNewLabel="Add New Card Type"
            addNewPlaceholder="Enter card type"
            addNewDescription="Add a custom card type that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="urgency">Urgency</Label>
          <SelectWithAdd
            value={urgency}
            onValueChange={setUrgency}
            placeholder="Select urgency"
            options={[
              { value: "standard", label: "Standard (2 weeks)" },
              { value: "rush", label: "Rush (1 week)" },
              { value: "urgent", label: "Urgent (3 days)" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Urgency Level Added",
                description: `"${newValue}" has been added to the urgency levels.`,
              })
            }}
            addNewLabel="Add New Urgency Level"
            addNewPlaceholder="Enter urgency level"
            addNewDescription="Add a custom urgency level that's not in the list"
            required
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="estimated-cost">Estimated Cost (GHS)</Label>
          <Input id="estimated-cost" type="number" placeholder="e.g., 500" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="additional-info">Additional Information</Label>
        <Textarea
          id="additional-info"
          placeholder="Any additional details about the card design, special requirements, or delivery instructions..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="design-notes">Design Notes</Label>
        <Textarea
          id="design-notes"
          placeholder="Specify any design preferences, logo placement, color schemes, or reference existing designs..."
          rows={3}
        />
      </div>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Request"}
        </Button>
      </div>
    </form>
  )
}
