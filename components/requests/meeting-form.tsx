"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

export function MeetingForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [meetingType, setMeetingType] = useState("")
  const [duration, setDuration] = useState("")
  const [location, setLocation] = useState("")

  const [locations, setLocations] = useState<Array<{ id: number; name: string; region: string }>>([])
  const [loadingLocations, setLoadingLocations] = useState(true)

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch("/api/lookup/locations")
        if (response.ok) {
          setLocations(await response.json())
        }
      } catch (error) {
        console.error("[v0] Error fetching locations:", error)
        toast({
          title: "Warning",
          description: "Unable to load locations",
          variant: "destructive",
        })
      } finally {
        setLoadingLocations(false)
      }
    }

    fetchLocations()
  }, [toast])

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
          <Select value={meetingType} onValueChange={setMeetingType}>
            <SelectTrigger id="meeting-type">
              <SelectValue placeholder="Select meeting type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="initial">Initial Consultation</SelectItem>
              <SelectItem value="follow-up">Follow-up Meeting</SelectItem>
              <SelectItem value="presentation">Service Presentation</SelectItem>
              <SelectItem value="review">Quarterly Review</SelectItem>
              <SelectItem value="contract">Contract Discussion</SelectItem>
            </SelectContent>
          </Select>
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
          <Select value={location} onValueChange={setLocation} disabled={loadingLocations}>
            <SelectTrigger id="location">
              <SelectValue placeholder={loadingLocations ? "Loading..." : "Select location"} />
            </SelectTrigger>
            <SelectContent>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id.toString()}>
                  {loc.name} {loc.region && `(${loc.region})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="duration">Expected Duration (hours)</Label>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger id="duration">
              <SelectValue placeholder="Select duration" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.5">30 minutes</SelectItem>
              <SelectItem value="1">1 hour</SelectItem>
              <SelectItem value="1.5">1.5 hours</SelectItem>
              <SelectItem value="2">2 hours</SelectItem>
              <SelectItem value="3">3 hours</SelectItem>
            </SelectContent>
          </Select>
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
