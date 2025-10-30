"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  Edit,
  MapPin,
  Calendar,
  User,
  FileText,
  AlertCircle,
  CheckCircle2,
  Lock,
  Unlock,
  Printer,
  Download,
  Trash2,
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { generatePestControlPDF, openPDFInNewWindow } from "@/lib/pdf-templates"

export default function PestRequestDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const [request, setRequest] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState(false)

  useEffect(() => {
    async function fetchRequest() {
      if (!params.id || !user) return

      try {
        const response = await fetch(`/api/pest-requests/${params.id}`)
        const result = await response.json()

        if (result.success) {
          setRequest(result.data)
        } else {
          throw new Error(result.error || "Failed to load request")
        }
      } catch (error) {
        console.error("[v0] Error fetching pest request:", error)
        toast({
          title: "Error",
          description: "Failed to load request details",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchRequest()
  }, [params.id, user, toast])

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-500/10 text-green-700 dark:text-green-400"
      case "pending":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
      case "in progress":
      case "assigned":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400"
      case "cancelled":
      case "rejected":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-red-500/10 text-red-700 dark:text-red-400"
      case "medium":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
      case "low":
        return "bg-green-500/10 text-green-700 dark:text-green-400"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading request details...</p>
        </div>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Request Not Found</h2>
        <p className="text-muted-foreground mb-4">The pest control request you're looking for doesn't exist.</p>
        <Button onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Back
        </Button>
      </div>
    )
  }

  const canEdit = user?.role_name === "non-staff" && request.requested_by === user.id

  const canDelete = () => {
    const status = request?.status?.toLowerCase()
    if (status !== "pending") {
      return false
    }
    if (!user) {
      return false
    }
    const elevatedRoles = new Set([
      "admin",
      "director",
      "marketing-head",
      "marketing-head-office",
      "hod",
    ])
    const isOwner = request?.requested_by === user.id
    const hasElevatedRole = elevatedRoles.has(user.role_name || "")
    return isOwner || hasElevatedRole
  }

  // Check if user is marketing and can claim/release
  const isMarketing = ["marketing-head", "marketing-head-office", "marketing-regional"].includes(user?.role_name || "")
  const isHeadOffice = ["marketing-head", "marketing-head-office", "admin", "director", "hod"].includes(user?.role_name || "")
  const canClaim = isMarketing && request.is_from_non_staff && !request.claimed_by
  const canRelease = isMarketing && request.is_from_non_staff && (request.claimed_by === user?.id || isHeadOffice)
  const isViewOnly = isHeadOffice && request.claimed_by && request.claimed_by !== user?.id

  const handleClaim = async () => {
    setClaiming(true)
    try {
      const response = await fetch(`/api/pest-requests/${request.id}/claim`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "claim" }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        toast({
          title: "Request Claimed",
          description: "You have successfully claimed this request",
        })
        // Refresh request data
        const refreshResponse = await fetch(`/api/pest-requests/${params.id}`)
        const refreshResult = await refreshResponse.json()
        if (refreshResult.success) {
          setRequest(refreshResult.data)
        }
      } else {
        throw new Error(result.error || "Failed to claim request")
      }
    } catch (error: any) {
      console.error("[v0] Error claiming request:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to claim request",
        variant: "destructive",
      })
    } finally {
      setClaiming(false)
    }
  }

  const handleRelease = async () => {
    setClaiming(true)
    try {
      const response = await fetch(`/api/pest-requests/${request.id}/claim`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "release" }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        toast({
          title: "Request Released",
          description: "You have successfully released this request",
        })
        // Refresh request data
        const refreshResponse = await fetch(`/api/pest-requests/${params.id}`)
        const refreshResult = await refreshResponse.json()
        if (refreshResult.success) {
          setRequest(refreshResult.data)
        }
      } else {
        throw new Error(result.error || "Failed to release request")
      }
    } catch (error: any) {
      console.error("[v0] Error releasing request:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to release request",
        variant: "destructive",
      })
    } finally {
      setClaiming(false)
    }
  }

  const handleDelete = async () => {
    if (!request) {
      return
    }

    if (!window.confirm("Delete this pest request? Approved or completed requests cannot be removed.")) {
      return
    }

    try {
      const response = await fetch(`/api/pest-requests/${request.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Unable to delete request" }))
        throw new Error(body.error || "Unable to delete request")
      }

      toast({
        title: "Request deleted",
        description: "The pest request was removed successfully.",
      })
      router.push("/dashboard/pest-requests")
    } catch (error: any) {
      toast({
        title: "Delete failed",
        description: error?.message || "This request could not be deleted. It may already be approved.",
        variant: "destructive",
      })
    }
  }

  const buildPdfData = () => {
    if (!request) {
      return null
    }

    const isStaffRequest = !request.is_from_non_staff
    const serviceNames: string[] = Array.isArray(request.services)
      ? request.services
          .map((service: any) => service?.pest_services?.name || service?.custom_service_name || "")
          .filter(Boolean)
      : []

    const insectRegex = /insect|mosquito|cockroach|termite|ant|fly/i
    const rodentRegex = /rodent|rat|mouse|mice/i
    const reptileRegex = /reptile|snake|gecko|lizard/i

    const hasInsectControl = serviceNames.some((name) => insectRegex.test(name))
    const hasRodentControl = serviceNames.some((name) => rodentRegex.test(name))
    const hasReptileControl = serviceNames.some((name) => reptileRegex.test(name))

    const otherServices = serviceNames.filter((name) => {
      if (hasInsectControl && insectRegex.test(name)) return false
      if (hasRodentControl && rodentRegex.test(name)) return false
      if (hasReptileControl && reptileRegex.test(name)) return false
      return true
    })

    const locationName = request.custom_location_name || request.location?.name || request.assigned_location?.name || request.service_location || "Not provided"
    const facilitiesToBeTreated = request.facility_type
      ? `${request.facility_type}${request.number_of_rooms ? ` - ${request.number_of_rooms} rooms` : ""}`
      : locationName

    const requestedDate = request.requested_service_date || request.scheduled_date || request.created_at
    const applicantDate = request.applicant_signature_date || request.created_at

    return {
      id: request.request_number || request.id,
      fullName:
        request.requested_by_user?.full_name || request.custom_client_name || request.contact_person || "",
      designation: "",
      department: request.department?.name || request.custom_department_name || "",
      facilitiesToBeTreated,
      location: locationName,
      services: {
        insectControl: hasInsectControl,
        rodentControl: hasRodentControl,
        reptileControl: hasReptileControl,
        other: otherServices.join(", "),
      },
      dateRequired: requestedDate ? new Date(requestedDate).toLocaleString() : "Not provided",
      telephone: request.requested_by_user?.phone || request.contact_person || "",
      hodName: request.hod_name || "",
      applicantSignatureDate: applicantDate ? new Date(applicantDate).toLocaleDateString() : "",
      isStaff: isStaffRequest,
    }
  }

  const handleGeneratePdf = (mode: "print" | "download") => {
    const pdfData = buildPdfData()
    if (!pdfData) {
      toast({ title: "PDF unavailable", description: "Request data is incomplete", variant: "destructive" })
      return
    }

    const html = generatePestControlPDF(pdfData)
    openPDFInNewWindow(html, { autoPrint: mode === "print" })
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Pest Request Details</h1>
            <p className="text-muted-foreground mt-1">Request ID: #{request.id}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" onClick={() => handleGeneratePdf("print")}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="secondary" onClick={() => handleGeneratePdf("download")}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
          {canEdit && request.status?.toLowerCase() === "pending" && (
            <Link href={`/dashboard/pest-requests/${request.id}/edit`}>
              <Button>
                <Edit className="mr-2 h-4 w-4" />
                Edit Request
              </Button>
            </Link>
          )}
            {/* Status and Priority */}
            <div className="grid gap-4 md:grid-cols-2">
              <Lock className="mr-2 h-4 w-4" />
              Claim Request
            </Button>
          )}
          {canRelease && (
            <Button onClick={handleRelease} disabled={claiming} variant="outline">
              <Unlock className="mr-2 h-4 w-4" />
              Release Request
            </Button>
          )}
          {canDelete() && (
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* View-only warning for head office */}
      {isViewOnly && (
        <Card className="border-amber-500/50 bg-amber-500/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-medium text-amber-900 dark:text-amber-100">View Only Mode</p>
                <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                  This request has been claimed by another regional marketing officer. You can view but not edit this request.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status and Priority */}
      <div className="flex gap-4">
        <Card className="flex-1">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                <Badge className={getStatusColor(request.status)}>{request.status || "Pending"}</Badge>
              </div>
              <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Priority</p>
                <Badge className={getPriorityColor(request.priority)}>{request.priority || "Medium"}</Badge>
              </div>
              <AlertCircle className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Request Information */}
      <Card>
        <CardHeader>
          <CardTitle>Request Information</CardTitle>
          <CardDescription>Details about the pest control service request</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>Service Type</span>
              </div>
              <p className="font-medium">{request.service_type || "N/A"}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>Location</span>
              </div>
              <p className="font-medium">{request.location?.name || "N/A"}</p>
              {request.location?.region && <p className="text-sm text-muted-foreground">{request.location.region}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Requested By</span>
              </div>
              <p className="font-medium">{request.requested_by_user?.full_name || "N/A"}</p>
              {request.requested_by_user?.email && (
                <p className="text-sm text-muted-foreground">{request.requested_by_user.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Created Date</span>
              </div>
              <p className="font-medium">{new Date(request.created_at).toLocaleDateString()}</p>
              <p className="text-sm text-muted-foreground">{new Date(request.created_at).toLocaleTimeString()}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span>Description</span>
            </div>
            <p className="text-sm leading-relaxed">{request.description || "No description provided"}</p>
          </div>

          {Array.isArray(request.services) && request.services.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Requested Services</span>
                </div>
                <ul className="space-y-2 text-sm">
                  {request.services.map((service: any) => {
                    const serviceName = service?.pest_services?.name || service?.custom_service_name || "Custom Service"
                    return (
                      <li
                        key={service.id}
                        className="flex flex-col gap-1 rounded-md border border-border/60 p-3 md:flex-row md:items-center md:justify-between"
                      >
                        <div className="font-medium text-foreground">{serviceName}</div>
                        <div className="text-xs text-muted-foreground md:text-sm">
                          Qty: {service.quantity || 1}
                          {service.notes ? <span className="ml-2 block md:inline">Notes: {service.notes}</span> : null}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </>
          )}

          {request.assigned_to_user && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Assigned To</span>
                </div>
                <p className="font-medium">{request.assigned_to_user.full_name}</p>
                {request.assigned_to_user.email && (
                  <p className="text-sm text-muted-foreground">{request.assigned_to_user.email}</p>
                )}
              </div>
            </>
          )}

          {request.assigned_location && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>Assigned Regional Office</span>
                </div>
                <p className="font-medium">{request.assigned_location.name}</p>
                {request.assigned_location.region && (
                  <p className="text-sm text-muted-foreground">{request.assigned_location.region}</p>
                )}
              </div>
            </>
          )}

          {/* Claimed Status - For non-staff requests */}
          {request.is_from_non_staff && request.claimed_by_user && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Lock className="h-4 w-4" />
                  <span>Claimed By</span>
                </div>
                <p className="font-medium">{request.claimed_by_user.full_name}</p>
                {request.claimed_at && (
                  <p className="text-sm text-muted-foreground">
                    Claimed on {new Date(request.claimed_at).toLocaleString()}
                  </p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Non-Staff Request Information */}
      {request.is_from_non_staff && (
        <Card>
          <CardHeader>
            <CardTitle>Non-Staff Request Details</CardTitle>
            <CardDescription>Additional information provided by the non-staff requester</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {request.requester_email && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Requester Email</p>
                  <p className="font-medium">{request.requester_email}</p>
                </div>
              )}
              {request.custom_location_name && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Facility Name</p>
                  <p className="font-medium">{request.custom_location_name}</p>
                </div>
              )}
              {request.facility_type && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Facility Type</p>
                  <p className="font-medium capitalize">{request.facility_type}</p>
                </div>
              )}
              {request.number_of_rooms && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Number of Rooms</p>
                  <p className="font-medium">{request.number_of_rooms}</p>
                </div>
              )}
            </div>

            {(request.gps_latitude || request.gps_longitude) && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">GPS Coordinates</p>
                  <p className="font-medium">
                    {request.gps_latitude && `Latitude: ${request.gps_latitude}`}
                    {request.gps_longitude && (request.gps_latitude ? " | " : "")}
                    {request.gps_longitude && `Longitude: ${request.gps_longitude}`}
                  </p>
                </div>
              </>
            )}

            {request.assigned_location && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Assigned Regional Office</p>
                  <p className="font-medium">{request.assigned_location.name}</p>
                  {request.assigned_location.region && (
                    <p className="text-sm text-muted-foreground">{request.assigned_location.region}</p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Client Information */}
      {request.client && (
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
            <CardDescription>Details about the client for this request</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Client Name</p>
                <p className="font-medium">{request.client.name}</p>
              </div>
              {request.client.email && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{request.client.email}</p>
                </div>
              )}
              {request.client.phone && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{request.client.phone}</p>
                </div>
              )}
              {request.client.address && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="font-medium">{request.client.address}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
