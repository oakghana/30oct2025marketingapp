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
import { Plus, X, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ServiceEntry {
  id: string
  service_id: string
  custom_service_name: string
  useCustomService: boolean
  quantity: number
  notes: string
}

export function PestControlFormV2() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Multiple services (up to 20)
  const [services, setServices] = useState<ServiceEntry[]>([
    {
      id: crypto.randomUUID(),
      service_id: "",
      custom_service_name: "",
      useCustomService: false,
      quantity: 1,
      notes: ""
    }
  ])
  
  const [priority, setPriority] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")

  // Additional fields for staff users
  const [clientId, setClientId] = useState("")
  const [customClientName, setCustomClientName] = useState("")
  const [useCustomClient, setUseCustomClient] = useState(false)
  
  const [departmentId, setDepartmentId] = useState("")
  const [customDepartmentName, setCustomDepartmentName] = useState("")
  const [useCustomDepartment, setUseCustomDepartment] = useState(false)
  
  const [hodName, setHodName] = useState("")
  const [contactPerson, setContactPerson] = useState("")
  
  const [rankId, setRankId] = useState("")
  const [customRankName, setCustomRankName] = useState("")
  const [useCustomRank, setUseCustomRank] = useState(false)
  
  const [requestedDate, setRequestedDate] = useState("")

  // Additional fields for non-staff users
  const [requesterEmail, setRequesterEmail] = useState("")
  const [facilityType, setFacilityType] = useState("")
  const [numberOfRooms, setNumberOfRooms] = useState("")
  const [customLocationName, setCustomLocationName] = useState("")
  const [gpsLatitude, setGpsLatitude] = useState("")
  const [gpsLongitude, setGpsLongitude] = useState("")
  const [assignedLocationId, setAssignedLocationId] = useState("")

  const [serviceTypes, setServiceTypes] = useState<Array<{ id: string; service_name: string }>>([])
  const [locations, setLocations] = useState<Array<{ id: string; name: string; region: string }>>([])
  const [clients, setClients] = useState<Array<{ id: string; name: string }>>([])
  const [departments, setDepartments] = useState<Array<{ id: string; department_name: string }>>([])
  const [ranks, setRanks] = useState<Array<{ id: string; rank_name: string }>>([])
  const [loadingLookups, setLoadingLookups] = useState(true)

  // Check if user is non-staff
  const isNonStaff = user?.role_name === "non-staff"

  useEffect(() => {
    const fetchLookupData = async () => {
      try {
        console.log("[PestControlFormV2] Starting lookup data fetch...")
        
        const requests = [
          fetch("/api/lookup/service-types"),
          fetch("/api/lookup/locations"),
        ]

        // Add additional lookups for staff users
        if (!isNonStaff) {
          requests.push(
            fetch("/api/lookup/clients"),
            fetch("/api/lookup/departments"),
            fetch("/api/lookup/ranks")
          )
        }

        const responses = await Promise.all(requests)
        const [serviceRes, locRes, clientRes, deptRes, rankRes] = responses

        if (serviceRes.ok) {
          const servicesData = await serviceRes.json()
          setServiceTypes(Array.isArray(servicesData) ? servicesData : [])
        }
        if (locRes.ok) {
          const locs = await locRes.json()
          setLocations(Array.isArray(locs) ? locs : Array.isArray(locs.locations) ? locs.locations : [])
        }
        if (!isNonStaff && clientRes && clientRes.ok) {
          const clientsData = await clientRes.json()
          setClients(Array.isArray(clientsData) ? clientsData : [])
        }
        if (!isNonStaff && deptRes && deptRes.ok) {
          const deptsData = await deptRes.json()
          setDepartments(Array.isArray(deptsData) ? deptsData : [])
        }
        if (!isNonStaff && rankRes && rankRes.ok) {
          const ranksData = await rankRes.json()
          setRanks(Array.isArray(ranksData) ? ranksData : [])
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
  }, [toast, isNonStaff])

  // Service management functions
  const addService = () => {
    if (services.length >= 20) {
      toast({
        title: "Maximum Reached",
        description: "You can add up to 20 services per request",
        variant: "destructive",
      })
      return
    }

    setServices([
      ...services,
      {
        id: crypto.randomUUID(),
        service_id: "",
        custom_service_name: "",
        useCustomService: false,
        quantity: 1,
        notes: ""
      }
    ])
  }

  const removeService = (id: string) => {
    if (services.length === 1) {
      toast({
        title: "Cannot Remove",
        description: "At least one service is required",
        variant: "destructive",
      })
      return
    }
    setServices(services.filter(s => s.id !== id))
  }

  const updateService = (id: string, field: keyof ServiceEntry, value: any) => {
    setServices(services.map(s => 
      s.id === id ? { ...s, [field]: value } : s
    ))
  }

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

    // Validate at least one service is selected
    const validServices = services.filter(s => 
      (s.useCustomService && s.custom_service_name.trim()) || 
      (!s.useCustomService && s.service_id)
    )

    if (validServices.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one service",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const requestData: any = {
        requested_by: user.id,
        description: description,
        priority: priority,
        status: "pending",
        services: validServices.map(s => ({
          service_id: s.useCustomService ? null : s.service_id,
          custom_service_name: s.useCustomService ? s.custom_service_name : null,
          quantity: s.quantity,
          notes: s.notes
        }))
      }

      // For staff users
      if (!isNonStaff) {
        requestData.location_id = location
        
        if (useCustomClient) {
          requestData.custom_client_name = customClientName
        } else {
          requestData.client_id = clientId
        }
        
        if (useCustomDepartment) {
          requestData.custom_department_name = customDepartmentName
        } else {
          requestData.department_id = departmentId
        }
        
        requestData.hod_name = hodName
        requestData.contact_person = contactPerson
        
        if (useCustomRank) {
          requestData.custom_rank_name = customRankName
        } else {
          requestData.rank_id = rankId
        }
        
        requestData.requested_service_date = requestedDate
      } else {
        // For non-staff users
        requestData.is_from_non_staff = true
        requestData.requester_email = requesterEmail
        requestData.facility_type = facilityType
        requestData.number_of_rooms = numberOfRooms ? parseInt(numberOfRooms) : null
        requestData.custom_location_name = customLocationName
        requestData.gps_latitude = gpsLatitude ? parseFloat(gpsLatitude) : null
        requestData.gps_longitude = gpsLongitude ? parseFloat(gpsLongitude) : null
        requestData.assigned_location_id = assignedLocationId || null
      }

      console.log("[v0] Submitting pest request with services:", requestData)

      const response = await fetch("/api/pest-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        toast({
          title: "Request Submitted",
          description: `Your pest control request with ${validServices.length} service(s) has been submitted successfully.`,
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
      {/* Services Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Services Required ({services.length}/20)</CardTitle>
            <Button
              type="button"
              onClick={addService}
              disabled={services.length >= 20}
              size="sm"
              variant="outline"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {services.map((service, index) => (
            <Card key={service.id} className="relative">
              <CardContent className="pt-6 space-y-4">
                {/* Remove button */}
                {services.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeService(service.id)}
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}

                <div className="text-sm font-medium text-muted-foreground mb-2">
                  Service #{index + 1}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Service Selection */}
                  <div className="space-y-2">
                    <Label>Service Type *</Label>
                    {!service.useCustomService ? (
                      <Select
                        value={service.service_id}
                        onValueChange={(value) => updateService(service.id, 'service_id', value)}
                        disabled={loadingLookups}
                        required={!service.useCustomService}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={loadingLookups ? "Loading..." : "Select service"} />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceTypes.map((st) => (
                            <SelectItem key={st.id} value={st.id}>
                              {st.service_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={service.custom_service_name}
                        onChange={(e) => updateService(service.id, 'custom_service_name', e.target.value)}
                        placeholder="Enter custom service name"
                        required={service.useCustomService}
                      />
                    )}
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => {
                        updateService(service.id, 'useCustomService', !service.useCustomService)
                        updateService(service.id, 'service_id', '')
                        updateService(service.id, 'custom_service_name', '')
                      }}
                      className="p-0 h-auto"
                    >
                      {service.useCustomService ? "Choose from list" : "Enter custom service"}
                    </Button>
                  </div>

                  {/* Quantity */}
                  <div className="space-y-2">
                    <Label htmlFor={`quantity-${service.id}`}>Quantity *</Label>
                    <Input
                      id={`quantity-${service.id}`}
                      type="number"
                      min="1"
                      value={service.quantity}
                      onChange={(e) => updateService(service.id, 'quantity', parseInt(e.target.value) || 1)}
                      required
                    />
                  </div>

                  {/* Notes */}
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor={`notes-${service.id}`}>Service Notes</Label>
                    <Textarea
                      id={`notes-${service.id}`}
                      value={service.notes}
                      onChange={(e) => updateService(service.id, 'notes', e.target.value)}
                      placeholder="Any specific requirements or notes for this service"
                      rows={2}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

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
                  <SelectItem key={loc.id} value={loc.id}>
                    {loc.name} {loc.region && `(${loc.region})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Client - Staff only */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="client">Client *</Label>
            {!useCustomClient ? (
              <Select value={clientId} onValueChange={setClientId} disabled={loadingLookups} required={!useCustomClient}>
                <SelectTrigger id="client">
                  <SelectValue placeholder={loadingLookups ? "Loading clients..." : "Select client"} />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={customClientName}
                onChange={(e) => setCustomClientName(e.target.value)}
                placeholder="Enter custom client name"
                required={useCustomClient}
              />
            )}
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => {
                setUseCustomClient(!useCustomClient)
                setClientId("")
                setCustomClientName("")
              }}
              className="p-0 h-auto"
            >
              {useCustomClient ? "Choose from list" : "Enter custom client"}
            </Button>
          </div>
        )}

        {/* Department - Staff only */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="department">Department *</Label>
            {!useCustomDepartment ? (
              <Select value={departmentId} onValueChange={setDepartmentId} disabled={loadingLookups} required={!useCustomDepartment}>
                <SelectTrigger id="department">
                  <SelectValue placeholder={loadingLookups ? "Loading departments..." : "Select department"} />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.department_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={customDepartmentName}
                onChange={(e) => setCustomDepartmentName(e.target.value)}
                placeholder="Enter custom department name"
                required={useCustomDepartment}
              />
            )}
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => {
                setUseCustomDepartment(!useCustomDepartment)
                setDepartmentId("")
                setCustomDepartmentName("")
              }}
              className="p-0 h-auto"
            >
              {useCustomDepartment ? "Choose from list" : "Enter custom department"}
            </Button>
          </div>
        )}

        {/* Rank - Staff only */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="rank">Rank *</Label>
            {!useCustomRank ? (
              <Select value={rankId} onValueChange={setRankId} disabled={loadingLookups} required={!useCustomRank}>
                <SelectTrigger id="rank">
                  <SelectValue placeholder={loadingLookups ? "Loading ranks..." : "Select rank"} />
                </SelectTrigger>
                <SelectContent>
                  {ranks.map((rank) => (
                    <SelectItem key={rank.id} value={rank.id}>
                      {rank.rank_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={customRankName}
                onChange={(e) => setCustomRankName(e.target.value)}
                placeholder="Enter custom rank"
                required={useCustomRank}
              />
            )}
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => {
                setUseCustomRank(!useCustomRank)
                setRankId("")
                setCustomRankName("")
              }}
              className="p-0 h-auto"
            >
              {useCustomRank ? "Choose from list" : "Enter custom rank"}
            </Button>
          </div>
        )}

        {/* HOD Name - Staff only */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="hodName">Head of Department Name *</Label>
            <Input
              id="hodName"
              value={hodName}
              onChange={(e) => setHodName(e.target.value)}
              placeholder="Enter HOD name"
              required
            />
          </div>
        )}

        {/* Contact Person - Staff only */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="contactPerson">Contact Person *</Label>
            <Input
              id="contactPerson"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Enter contact person name"
              required
            />
          </div>
        )}

        {/* Requested Service Date - Staff only */}
        {!isNonStaff && (
          <div className="space-y-2">
            <Label htmlFor="requestedDate">Requested Service Date</Label>
            <Input
              id="requestedDate"
              type="date"
              value={requestedDate}
              onChange={(e) => setRequestedDate(e.target.value)}
            />
          </div>
        )}

        {/* Non-Staff Fields */}
        {isNonStaff && (
          <>
            <div className="space-y-2">
              <Label htmlFor="requesterEmail">Your Email *</Label>
              <Input
                id="requesterEmail"
                type="email"
                value={requesterEmail}
                onChange={(e) => setRequesterEmail(e.target.value)}
                placeholder="your.email@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="facilityType">Facility Type *</Label>
              <Select value={facilityType} onValueChange={setFacilityType} required>
                <SelectTrigger id="facilityType">
                  <SelectValue placeholder="Select facility type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="residential">Residential</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                  <SelectItem value="industrial">Industrial</SelectItem>
                  <SelectItem value="agricultural">Agricultural</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numberOfRooms">Number of Rooms</Label>
              <Input
                id="numberOfRooms"
                type="number"
                min="0"
                value={numberOfRooms}
                onChange={(e) => setNumberOfRooms(e.target.value)}
                placeholder="Enter number of rooms"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customLocationName">Location Name *</Label>
              <Input
                id="customLocationName"
                value={customLocationName}
                onChange={(e) => setCustomLocationName(e.target.value)}
                placeholder="e.g., My Home, Office Building"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gpsLatitude">GPS Latitude</Label>
              <Input
                id="gpsLatitude"
                type="number"
                step="any"
                value={gpsLatitude}
                onChange={(e) => setGpsLatitude(e.target.value)}
                placeholder="e.g., 5.6037"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gpsLongitude">GPS Longitude</Label>
              <Input
                id="gpsLongitude"
                type="number"
                step="any"
                value={gpsLongitude}
                onChange={(e) => setGpsLongitude(e.target.value)}
                placeholder="e.g., -0.1870"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignedLocation">Nearest Regional Office</Label>
              <Select value={assignedLocationId} onValueChange={setAssignedLocationId}>
                <SelectTrigger id="assignedLocation">
                  <SelectValue placeholder="Select nearest office" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name} {loc.region && `(${loc.region})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {/* Priority */}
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

        {/* Description */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Additional Details</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide any additional information about your pest control needs"
            rows={4}
          />
        </div>
      </div>

      <div className="flex gap-4 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || loadingLookups}>
          {isSubmitting ? "Submitting..." : "Submit Request"}
        </Button>
      </div>
    </form>
  )
}
