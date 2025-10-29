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

  // Custom input states
  const [useCustomLocation, setUseCustomLocation] = useState(false)
  const [customLocationName, setCustomLocationName] = useState("")
  const [useCustomMeetingType, setUseCustomMeetingType] = useState(false)
  const [customMeetingType, setCustomMeetingType] = useState("")
  const [useCustomDuration, setUseCustomDuration] = useState(false)
  const [customDuration, setCustomDuration] = useState("")

  const [locations, setLocations] = useState<Array<{ id: number; name: string; region: string }>>([])
  const [meetingTypes, setMeetingTypes] = useState<Array<{ id: number; name: string }>>([])
  const [loadingLocations, setLoadingLocations] = useState(true)
  const [loadingMeetingTypes, setLoadingMeetingTypes] = useState(true)

  useEffect(() => {
    const fetchLookupData = async () => {
      try {
        const [locationsResponse, meetingTypesResponse] = await Promise.all([
          fetch("/api/lookup/locations"),
          fetch("/api/lookup/meeting-types"),
        ])

        if (locationsResponse.ok) {
          setLocations(await locationsResponse.json())
        }
        if (meetingTypesResponse.ok) {
          setMeetingTypes(await meetingTypesResponse.json())
        }
      } catch (error) {
        console.error("[v0] Error fetching lookup data:", error)
        toast({
          title: "Warning",
          description: "Unable to load some dropdown options",
          variant: "destructive",
        })
      } finally {
        setLoadingLocations(false)
        setLoadingMeetingTypes(false)
      }
    }

    fetchLookupData()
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
          <div className="flex items-center justify-between">
            <Label htmlFor="meeting-type">Meeting Type *</Label>
            <button
              type="button"
              onClick={() => setUseCustomMeetingType(!useCustomMeetingType)}
              className="text-xs text-blue-600 hover:underline"
            >
              {useCustomMeetingType ? "Select from list" : "Enter custom"}
            </button>
          </div>
          {useCustomMeetingType ? (
            <Input
              id="meeting-type"
              type="text"
              placeholder="Enter custom meeting type"
              value={customMeetingType}
              onChange={(e) => setCustomMeetingType(e.target.value)}
              required
            />
          ) : (
            <Select value={meetingType} onValueChange={setMeetingType} disabled={loadingMeetingTypes} required={!useCustomMeetingType}>
              <SelectTrigger id="meeting-type">
                <SelectValue placeholder={loadingMeetingTypes ? "Loading..." : "Select meeting type"} />
              </SelectTrigger>
              <SelectContent>
                {meetingTypes.length === 0 && !loadingMeetingTypes && (
                  <div className="p-2 text-sm text-muted-foreground">No meeting types available</div>
                )}
                {meetingTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id.toString()}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <p className="text-xs text-muted-foreground">
            {useCustomMeetingType ? "Enter a new meeting type" : "Select from existing types or click 'Enter custom'"}
          </p>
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
          <div className="flex items-center justify-between">
            <Label htmlFor="location">Location *</Label>
            <button
              type="button"
              onClick={() => setUseCustomLocation(!useCustomLocation)}
              className="text-xs text-blue-600 hover:underline"
            >
              {useCustomLocation ? "Select from list" : "Enter custom"}
            </button>
          </div>
          {useCustomLocation ? (
            <Input
              id="location"
              type="text"
              placeholder="Enter custom location"
              value={customLocationName}
              onChange={(e) => setCustomLocationName(e.target.value)}
              required
            />
          ) : (
            <Select value={location} onValueChange={setLocation} disabled={loadingLocations} required={!useCustomLocation}>
              <SelectTrigger id="location">
                <SelectValue placeholder={loadingLocations ? "Loading..." : "Select location"} />
              </SelectTrigger>
              <SelectContent>
                {locations.length === 0 && !loadingLocations && (
                  <div className="p-2 text-sm text-muted-foreground">No locations available</div>
                )}
                {locations.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id.toString()}>
                    {loc.name} {loc.region && `(${loc.region})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <p className="text-xs text-muted-foreground">
            {useCustomLocation ? "Enter a new location name" : "Select from existing locations or click 'Enter custom'"}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="duration">Expected Duration (hours) *</Label>
            <button
              type="button"
              onClick={() => setUseCustomDuration(!useCustomDuration)}
              className="text-xs text-blue-600 hover:underline"
            >
              {useCustomDuration ? "Select from list" : "Enter custom"}
            </button>
          </div>
          {useCustomDuration ? (
            <Input
              id="duration"
              type="text"
              placeholder="Enter custom duration (e.g., 2.5 hours)"
              value={customDuration}
              onChange={(e) => setCustomDuration(e.target.value)}
              required
            />
          ) : (
            <Select value={duration} onValueChange={setDuration} required={!useCustomDuration}>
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
          )}
          <p className="text-xs text-muted-foreground">
            {useCustomDuration ? "Enter a custom duration" : "Select from existing durations or click 'Enter custom'"}
          </p>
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
