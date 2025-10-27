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

export function PestControlForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serviceType, setServiceType] = useState("")
  const [priority, setPriority] = useState("")
  const [location, setLocation] = useState("")

  const [serviceTypes, setServiceTypes] = useState<Array<{ id: number; service_name: string }>>([])
  const [locations, setLocations] = useState<Array<{ id: number; name: string; region: string }>>([])
  const [loadingLookups, setLoadingLookups] = useState(true)

  useEffect(() => {
    const fetchLookupData = async () => {
      try {
        const [serviceRes, locRes] = await Promise.all([
          fetch("/api/lookup/service-types"),
          fetch("/api/lookup/locations"),
        ])

        if (serviceRes.ok) setServiceTypes(await serviceRes.json())
        if (locRes.ok) setLocations(await locRes.json())
      } catch (error) {
        console.error("[v0] Error fetching lookup data:", error)
        toast({
          title: "Warning",
          description: "Some dropdown options may not be available",
          variant: "destructive",
        })
      } finally {
        setLoadingLookups(false)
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
          <Select value={location} onValueChange={setLocation} disabled={loadingLookups}>
            <SelectTrigger id="location">
              <SelectValue placeholder={loadingLookups ? "Loading locations..." : "Select location"} />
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
          <Label htmlFor="service-type">Service Type</Label>
          <Select value={serviceType} onValueChange={setServiceType} disabled={loadingLookups}>
            <SelectTrigger id="service-type">
              <SelectValue placeholder={loadingLookups ? "Loading..." : "Select service type"} />
            </SelectTrigger>
            <SelectContent>
              {serviceTypes.map((service) => (
                <SelectItem key={service.id} value={service.id.toString()}>
                  {service.service_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="preferred-date">Preferred Date</Label>
          <Input id="preferred-date" type="date" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger id="priority">
              <SelectValue placeholder="Select priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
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
