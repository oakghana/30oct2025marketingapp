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

export function MeetingForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [meetingType, setMeetingType] = useState("")
  const [duration, setDuration] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    toast({
      title: "Request Submitted",
      description: "Your meeting request has been submitted for approval.",
    })

    setIsSubmitting(false)
    router.push("/dashboard/requests")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="client-name">Client/Company Name</Label>
          <Input id="client-name" placeholder="e.g., ABC Corporation" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="meeting-type">Meeting Type</Label>
          <SelectWithAdd
            value={meetingType}
            onValueChange={setMeetingType}
            placeholder="Select meeting type"
            options={[
              { value: "initial", label: "Initial Consultation" },
              { value: "follow-up", label: "Follow-up Meeting" },
              { value: "presentation", label: "Service Presentation" },
              { value: "review", label: "Quarterly Review" },
              { value: "contract", label: "Contract Discussion" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Meeting Type Added",
                description: `"${newValue}" has been added to the meeting types.`,
              })
            }}
            addNewLabel="Add New Meeting Type"
            addNewPlaceholder="Enter meeting type"
            addNewDescription="Add a custom meeting type that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="meeting-date">Preferred Date</Label>
          <Input id="meeting-date" type="date" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="meeting-time">Preferred Time</Label>
          <Input id="meeting-time" type="time" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" placeholder="e.g., Client Office, Our Office" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="duration">Expected Duration (hours)</Label>
          <SelectWithAdd
            value={duration}
            onValueChange={setDuration}
            placeholder="Select duration"
            options={[
              { value: "0.5", label: "30 minutes" },
              { value: "1", label: "1 hour" },
              { value: "1.5", label: "1.5 hours" },
              { value: "2", label: "2 hours" },
              { value: "3", label: "3 hours" },
            ]}
            onAddNew={(newValue) => {
              toast({
                title: "Duration Added",
                description: `"${newValue}" has been added to the duration options.`,
              })
            }}
            addNewLabel="Add New Duration"
            addNewPlaceholder="Enter duration (e.g., 4 hours)"
            addNewDescription="Add a custom duration that's not in the list"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="attendees">Number of Attendees</Label>
          <Input id="attendees" type="number" placeholder="e.g., 5" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estimated-cost">Estimated Cost (GHS)</Label>
          <Input id="estimated-cost" type="number" placeholder="e.g., 1200" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="meeting-purpose">Meeting Purpose/Agenda</Label>
        <Textarea
          id="meeting-purpose"
          placeholder="Describe the purpose of the meeting and key discussion points..."
          rows={4}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="special-requirements">Special Requirements</Label>
        <Textarea
          id="special-requirements"
          placeholder="Any special arrangements needed (refreshments, equipment, materials, etc.)..."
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
