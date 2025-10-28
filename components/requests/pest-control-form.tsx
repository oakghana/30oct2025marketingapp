"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

export function PestControlForm() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serviceType, setServiceType] = useState("")
  const [priority, setPriority] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")

  // Additional fields for non-staff users
  const [requesterEmail, setRequesterEmail] = useState("")
  const [facilityType, setFacilityType] = useState("")
  const [numberOfRooms, setNumberOfRooms] = useState("")
  const [customLocationName, setCustomLocationName] = useState("")
  const [gpsLatitude, setGpsLatitude] = useState("")
  const [gpsLongitude, setGpsLongitude] = useState("")
  const [assignedLocationId, setAssignedLocationId] = useState("") // Regional location to handle request

  const [serviceTypes, setServiceTypes] = useState<Array<{ id: number; service_name: string }>>([])
  const [locations, setLocations] = useState<Array<{ id: number; name: string; region: string }>>([])
  const [loadingLookups, setLoadingLookups] = useState(true)

  // Check if user is non-staff
  const isNonStaff = user?.role_name === "non-staff"

  useEffect(() => {
    const fetchLookupData = async () => {
      try {
        const [serviceRes, locRes] = await Promise.all([
          fetch("/api/lookup/service-types"),
          fetch("/api/lookup/locations"),
        ])

        if (serviceRes.ok) {
          const services = await serviceRes.json()
          setServiceTypes(Array.isArray(services) ? services : [])
        }
        if (locRes.ok) {
          const locs = await locRes.json()
          setLocations(Array.isArray(locs.locations) ? locs.locations : [])
        }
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

    if (!user?.id) {
      toast({
        title: "Error",
        description: "You must be logged in to submit a request",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const requestData: any = {
        requested_by: user.id,
        service_type: serviceType,
        description: description,
        priority: priority,
        status: "pending",
      }

      // For staff users, location_id is required
      if (!isNonStaff) {
        requestData.location_id = Number.parseInt(location)
      } else {
        // For non-staff users, add additional fields
        requestData.is_from_non_staff = true
        requestData.requester_email = requesterEmail
        requestData.facility_type = facilityType
        requestData.number_of_rooms = numberOfRooms ? Number.parseInt(numberOfRooms) : null
        requestData.custom_location_name = customLocationName
        requestData.gps_latitude = gpsLatitude ? parseFloat(gpsLatitude) : null
        requestData.gps_longitude = gpsLongitude ? parseFloat(gpsLongitude) : null
        requestData.assigned_location_id = assignedLocationId ? Number.parseInt(assignedLocationId) : null
      }

      console.log("[v0] Submitting pest request:", requestData)

      const response = await fetch("/api/pest-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        toast({
          title: "Request Submitted",
          description: "Your pest control request has been submitted successfully.",
        })
        router.push("/dashboard/pest-requests")
        router.refresh()
      } else {
        throw new Error(result.error || "Failed to submit request")
      }
    } catch (error: any) {
      console.error("[v0] Error submitting request:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to submit your request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Location - Only for staff users */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="location">Location/Site *</Label>
            <Select value={location} onValueChange={setLocation} disabled={loadingLookups} required>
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
        )}

        {/* Email - Only for non-staff users */}
        {isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              value={requesterEmail}
              onChange={(e) => setRequesterEmail(e.target.value)}
              required
            />
          </div>
        )}

        {/* Custom Location Name - Only for non-staff users */}
        {isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="custom-location">Location/Facility Name *</Label>
            <Input
              id="custom-location"
              type="text"
              placeholder="e.g., My Home, Office Building"
              value={customLocationName}
              onChange={(e) => setCustomLocationName(e.target.value)}
              required
            />
          </div>
        )}

        {/* Assigned Regional Location - Only for non-staff users */}
        {isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="assigned-location">Nearest QCC Regional Office *</Label>
            <Select value={assignedLocationId} onValueChange={setAssignedLocationId} disabled={loadingLookups} required>
              <SelectTrigger id="assigned-location">
                <SelectValue placeholder={loadingLookups ? "Loading locations..." : "Select nearest office"} />
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id.toString()}>
                    {loc.name} {loc.region && `(${loc.region})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Select the QCC office nearest to your location</p>
          </div>
        )}

        {/* Facility Type - Only for non-staff users */}
        {isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="facility-type">Facility Type *</Label>
            <Select value={facilityType} onValueChange={setFacilityType} required>
              <SelectTrigger id="facility-type">
                <SelectValue placeholder="Select facility type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="residential">Residential</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
                <SelectItem value="industrial">Industrial</SelectItem>
                <SelectItem value="agricultural">Agricultural</SelectItem>
                <SelectItem value="educational">Educational</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
                <SelectItem value="hospitality">Hospitality</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Number of Rooms - Only for non-staff users */}
        {isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="rooms">Number of Rooms</Label>
            <Input
              id="rooms"
              type="number"
              min="0"
              placeholder="e.g., 5"
              value={numberOfRooms}
              onChange={(e) => setNumberOfRooms(e.target.value)}
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="service-type">Service Type *</Label>
          <Select value={serviceType} onValueChange={setServiceType} disabled={loadingLookups} required>
            <SelectTrigger id="service-type">
              <SelectValue placeholder={loadingLookups ? "Loading..." : "Select service type"} />
            </SelectTrigger>
            <SelectContent>
              {serviceTypes.map((service) => (
                <SelectItem key={service.id} value={service.service_name}>
                  {service.service_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority *</Label>
          <Select value={priority} onValueChange={setPriority} required>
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
      </div>

      {/* GPS Coordinates - Only for non-staff users */}
      {isNonStaff && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="latitude">GPS Latitude (Optional)</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              placeholder="e.g., 5.6037"
              value={gpsLatitude}
              onChange={(e) => setGpsLatitude(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Decimal format (e.g., 5.6037)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="longitude">GPS Longitude (Optional)</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              placeholder="e.g., -0.1870"
              value={gpsLongitude}
              onChange={(e) => setGpsLongitude(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Decimal format (e.g., -0.1870)</p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="description">Pest Issue Description *</Label>
        <Textarea
          id="description"
          placeholder="Describe the pest problem, affected areas, and any specific concerns..."
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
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

export default PestControlForm
