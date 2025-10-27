"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

export default function EditPestRequestPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [locations, setLocations] = useState<any[]>([])
  const [serviceTypes, setServiceTypes] = useState<any[]>([])
  const [formData, setFormData] = useState({
    location_id: "",
    service_type: "",
    description: "",
    priority: "medium",
  })

  useEffect(() => {
    async function fetchData() {
      if (!params.id || !user) return

      try {
        // Fetch request details
        const requestRes = await fetch(`/api/pest-requests/${params.id}`)
        const requestResult = await requestRes.json()

        if (!requestResult.success) {
          throw new Error("Failed to load request")
        }

        const request = requestResult.data

        // Check if user can edit this request
        if (user.role_name === "non-staff" && request.requested_by !== user.id) {
          toast({
            title: "Access Denied",
            description: "You can only edit your own requests",
            variant: "destructive",
          })
          router.push("/dashboard/pest-requests")
          return
        }

        // Check if request can be edited
        if (request.status?.toLowerCase() !== "pending") {
          toast({
            title: "Cannot Edit",
            description: "Only pending requests can be edited",
            variant: "destructive",
          })
          router.push(`/dashboard/pest-requests/${params.id}`)
          return
        }

        setFormData({
          location_id: request.location_id?.toString() || "",
          service_type: request.service_type || "",
          description: request.description || "",
          priority: request.priority || "medium",
        })

        // Fetch locations
        const locRes = await fetch("/api/lookup/locations")
        if (locRes.ok) {
          const locData = await locRes.json()
          setLocations(locData.locations || [])
        }

        // Fetch service types
        const stRes = await fetch("/api/lookup/service-types")
        if (stRes.ok) {
          const stData = await stRes.json()
          setServiceTypes(Array.isArray(stData) ? stData : [])
        }
      } catch (error) {
        console.error("[v0] Error loading request:", error)
        toast({
          title: "Error",
          description: "Failed to load request details",
          variant: "destructive",
        })
        router.push("/dashboard/pest-requests")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id, user, router, toast])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch(`/api/pest-requests/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location_id: Number.parseInt(formData.location_id),
          service_type: formData.service_type,
          description: formData.description,
          priority: formData.priority,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: "Pest request updated successfully",
        })
        router.push(`/dashboard/pest-requests/${params.id}`)
      } else {
        throw new Error(result.error || "Failed to update request")
      }
    } catch (error) {
      console.error("[v0] Error updating request:", error)
      toast({
        title: "Error",
        description: "Failed to update pest request",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Pest Request</h1>
          <p className="text-muted-foreground mt-1">Update your pest control service request</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Request Details</CardTitle>
            <CardDescription>Update the information for your pest control request</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Select
                value={formData.location_id}
                onValueChange={(value) => setFormData({ ...formData, location_id: value })}
              >
                <SelectTrigger id="location">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((location) => (
                    <SelectItem key={location.id} value={location.id.toString()}>
                      {location.name} {location.region && `(${location.region})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="serviceType">Service Type *</Label>
              <Select
                value={formData.service_type}
                onValueChange={(value) => setFormData({ ...formData, service_type: value })}
              >
                <SelectTrigger id="serviceType">
                  <SelectValue placeholder="Select service type" />
                </SelectTrigger>
                <SelectContent>
                  {serviceTypes.map((type) => (
                    <SelectItem key={type.id || type.service_name} value={type.service_name}>
                      {type.service_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority *</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the pest control service needed..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={submitting}>
                <Save className="mr-2 h-4 w-4" />
                {submitting ? "Updating..." : "Update Request"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={submitting}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
