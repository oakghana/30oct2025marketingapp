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

export function PestControlForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serviceType, setServiceType] = useState("")
  const [priority, setPriority] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    toast({
      title: "Request Submitted",
      description: "Your pest control request has been submitted for approval.",
    })

    setIsSubmitting(false)
    router.push("/dashboard/requests")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="location">Location/Site</Label>
          <Input id="location" placeholder="e.g., Head Office, Warehouse A" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="service-type">Service Type</Label>
          <SelectWithAdd
            value={serviceType}
            onValueChange={setServiceType}
            placeholder="Select service type"
            options={[
              { value: "general", label: "General Pest Control" },
              { value: "termite", label: "Termite Treatment" },
              { value: "rodent", label: "Rodent Control" },
              { value: "fumigation", label: "Fumigation" },
              { value: "inspection", label: "Inspection Only" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Service Type Added",
                description: `"${newValue}" has been added to the service types.`,
              })
            }}
            addNewLabel="Add New Service Type"
            addNewPlaceholder="Enter service type name"
            addNewDescription="Add a custom service type that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="preferred-date">Preferred Date</Label>
          <Input id="preferred-date" type="date" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <SelectWithAdd
            value={priority}
            onValueChange={setPriority}
            placeholder="Select priority"
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
              { value: "urgent", label: "Urgent" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Priority Level Added",
                description: `"${newValue}" has been added to the priority levels.`,
              })
            }}
            addNewLabel="Add New Priority Level"
            addNewPlaceholder="Enter priority level"
            addNewDescription="Add a custom priority level that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="area-size">Area Size (sq ft)</Label>
          <Input id="area-size" type="number" placeholder="e.g., 5000" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estimated-cost">Estimated Cost (GHS)</Label>
          <Input id="estimated-cost" type="number" placeholder="e.g., 2500" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="pest-issue">Pest Issue Description</Label>
        <Textarea
          id="pest-issue"
          placeholder="Describe the pest problem, affected areas, and any specific concerns..."
          rows={4}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="special-requirements">Special Requirements</Label>
        <Textarea
          id="special-requirements"
          placeholder="Any special instructions, access requirements, or safety concerns..."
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
