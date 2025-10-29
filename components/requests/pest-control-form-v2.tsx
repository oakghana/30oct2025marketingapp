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
          console.log("[PestControlFormV2] Service types data:", servicesData)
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
    console.log(`[PestControlFormV2] Updating service ${id}:`, { field, value })
    const updated = services.map(s => 
      s.id === id ? { ...s, [field]: value } : s
    )
    console.log("[PestControlFormV2] Updated services:", updated)
    setServices(updated)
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
      {/* Services Section - Redesigned for Better UX */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="bg-primary/5 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl mb-1">Pest Control Services</CardTitle>
              <p className="text-sm text-muted-foreground">
                Select up to 20 services for this request
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm font-medium px-4 py-2 bg-background rounded-lg border shadow-sm">
                <span className="text-primary font-semibold">{services.length}</span>
                <span className="text-muted-foreground"> / 20</span>
              </div>
              <Button
                type="button"
                onClick={addService}
                disabled={services.length >= 20}
                size="default"
                className="gap-2 shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>Add Service</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-5">
          {services.map((service, index) => (
            <div 
              key={service.id} 
              className="relative p-6 rounded-xl border-2 border-muted hover:border-primary/40 hover:shadow-md transition-all duration-200 bg-card"
            >
              {/* Service Header with Number Badge */}
              <div className="flex items-start justify-between mb-5 pb-4 border-b-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-lg font-bold shadow-md">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">Service {index + 1}</h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <span className={`h-2 w-2 rounded-full ${service.useCustomService ? 'bg-amber-500' : 'bg-green-500'}`} />
                      {service.useCustomService ? "Custom Service Entry" : "Standard Service"}
                    </p>
                  </div>
                </div>
                {services.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeService(service.id)}
                    className="h-9 px-3 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
                  >
                    <Trash2 className="h-4 w-4 mr-1.5" />
                    Remove
                  </Button>
                )}
              </div>

              {/* Service Content Grid */}
              <div className="space-y-5">
                {/* Service Type Selection */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold flex items-center gap-2">
                      <span className="h-5 w-1 bg-primary rounded-full" />
                      Service Type 
                      <span className="text-destructive ml-1">*</span>
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        updateService(service.id, 'useCustomService', !service.useCustomService)
                        updateService(service.id, 'service_id', '')
                        updateService(service.id, 'custom_service_name', '')
                      }}
                      className="h-7 text-xs px-2 hover:bg-primary/10"
                    >
                      {service.useCustomService 
                        ? "← Use service list" 
                        : "Custom entry →"}
                    </Button>
                  </div>
                  
                  {!service.useCustomService ? (
                    <Select
                      value={service.service_id}
                      onValueChange={(value) => updateService(service.id, 'service_id', value)}
                      disabled={loadingLookups}
                      required={!service.useCustomService}
                    >
                      <SelectTrigger className="h-12 text-base border-2 hover:border-primary/50 transition-colors">
                        <SelectValue placeholder={
                          loadingLookups 
                            ? "⏳ Loading available services..." 
                            : "🔍 Select a pest control service"
                        } />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceTypes.length === 0 ? (
                          <div className="p-4 text-center text-sm text-muted-foreground">
                            <p className="font-medium">No services available</p>
                            <p className="text-xs mt-1">Please contact support if this persists</p>
                          </div>
                        ) : (
                          serviceTypes.map((st) => (
                            <SelectItem 
                              key={st.id} 
                              value={st.id.toString()}
                              className="py-3 cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-base font-medium">{st.service_name}</span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="space-y-2">
                      <Input
                        value={service.custom_service_name}
                        onChange={(e) => updateService(service.id, 'custom_service_name', e.target.value)}
                        placeholder="e.g., Bed Bug Treatment, Rodent Control, Termite Inspection..."
                        required={service.useCustomService}
                        className="h-12 text-base border-2 border-amber-200 focus-visible:border-amber-400"
                      />
                      <p className="text-xs text-muted-foreground pl-1">
                        💡 Enter the specific pest control service you need
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Quantity with +/- Buttons */}
                  <div className="space-y-3">
                    <Label className="text-base font-semibold flex items-center gap-2">
                      <span className="h-5 w-1 bg-primary rounded-full" />
                      Quantity
                      <span className="text-destructive ml-1">*</span>
                    </Label>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-12 w-12 border-2 hover:bg-primary/10 hover:border-primary"
                        onClick={() => {
                          const newQty = Math.max(1, service.quantity - 1)
                          updateService(service.id, 'quantity', newQty)
                        }}
                        disabled={service.quantity <= 1}
                      >
                        <span className="text-xl font-bold">-</span>
                      </Button>
                      <Input
                        type="number"
                        min="1"
                        max="999"
                        value={service.quantity}
                        onChange={(e) => updateService(service.id, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                        required
                        className="h-12 text-center text-xl font-bold border-2"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-12 w-12 border-2 hover:bg-primary/10 hover:border-primary"
                        onClick={() => updateService(service.id, 'quantity', service.quantity + 1)}
                      >
                        <span className="text-xl font-bold">+</span>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground pl-1">
                      📦 Number of applications/treatments needed
                    </p>
                  </div>

                  {/* Service Status/Info */}
                  <div className="space-y-3">
                    <Label className="text-base font-semibold flex items-center gap-2">
                      <span className="h-5 w-1 bg-muted rounded-full" />
                      Service Priority
                    </Label>
                    <div className="h-12 flex items-center justify-center px-4 rounded-lg border-2 border-muted bg-muted/30">
                      <span className="text-sm font-medium text-muted-foreground">
                        ⚡ Based on request priority
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground pl-1">
                      Priority is set for the entire request
                    </p>
                  </div>
                </div>

                {/* Notes Section */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <span className="h-5 w-1 bg-muted rounded-full" />
                    Additional Notes
                    <span className="text-muted-foreground font-normal text-sm">(Optional)</span>
                  </Label>
                  <Textarea
                    value={service.notes}
                    onChange={(e) => updateService(service.id, 'notes', e.target.value)}
                    placeholder="📝 Provide specific details about this service:
• Target areas (e.g., kitchen, warehouse, office space)
• Type of pest (e.g., cockroaches, rats, termites)
• Severity level
• Special handling requirements
• Access instructions or restrictions"
                    rows={4}
                    className="resize-none border-2 text-sm"
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Empty State - Shows when no services */}
          {services.length === 0 && (
            <div className="text-center py-16 px-4 rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/5">
              <div className="max-w-sm mx-auto">
                <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Plus className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No Services Added Yet</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Click the "Add Service" button above to start adding pest control services to your request
                </p>
                <Button type="button" onClick={addService} size="lg" className="gap-2">
                  <Plus className="h-5 w-5" />
                  Add Your First Service
                </Button>
              </div>
            </div>
          )}

          {/* Help Text */}
          <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <span className="font-semibold">💡 Tip:</span> You can add up to 20 different services in a single request. 
              Each service can have its own quantity and specific notes.
            </p>
          </div>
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
