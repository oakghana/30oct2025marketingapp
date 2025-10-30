"use client"

import type React from "react"
import { useState, useEffect, useCallback, useRef, useReducer, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { Plus, X, Trash2, CheckCircle2, Circle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"

interface ServiceEntry {
  id: string
  service_id: string
  custom_service_name: string
  useCustomService: boolean
  quantity: number
  notes: string
}

const MAX_SERVICES = 20

const createServiceEntry = (overrides: Partial<ServiceEntry> = {}): ServiceEntry => ({
  id: crypto.randomUUID(),
  service_id: "",
  custom_service_name: "",
  useCustomService: false,
  quantity: 1,
  notes: "",
  ...overrides,
})

type ServiceAction =
  | { type: "add"; entry: ServiceEntry }
  | { type: "addMany"; entries: ServiceEntry[] }
  | { type: "remove"; id: string }
  | { type: "update"; id: string; field: keyof ServiceEntry; value: ServiceEntry[keyof ServiceEntry] }
  | { type: "clear" }

const serviceReducer = (state: ServiceEntry[], action: ServiceAction): ServiceEntry[] => {
  switch (action.type) {
    case "add":
      return [...state, action.entry]
    case "addMany":
      return action.entries.length ? [...state, ...action.entries] : state
    case "remove":
      return state.filter(service => service.id !== action.id)
    case "update":
      return state.map(service =>
        service.id === action.id ? { ...service, [action.field]: action.value } : service,
      )
    case "clear":
      return []
    default:
      return state
  }
}

export function PestControlFormV2() {
  const router = useRouter()
  const { user } = useAuth()
  const lookupInitializedForRole = useRef<string | null>(null)
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Multiple services (up to 20)
  const [services, dispatchServices] = useReducer(serviceReducer, [] as ServiceEntry[])
  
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
  
  // Custom service state
  const [showCustomServiceInput, setShowCustomServiceInput] = useState(false)
  const [customServiceName, setCustomServiceName] = useState("")

  // Check if user is non-staff
  const isNonStaff = user?.role_name === "non-staff"

  useEffect(() => {
    // Don't fetch until user is loaded
    if (!user) return

    const roleKey = user.role_name ?? ""
    if (lookupInitializedForRole.current === roleKey) {
      return
    }

    lookupInitializedForRole.current = roleKey
    
    const fetchLookupData = async () => {
      const userIsNonStaff = user?.role_name === "non-staff"
      
      try {
        console.log("[PestControlFormV2] Starting lookup data fetch...")
        
        const requests = [
          fetch("/api/lookup/service-types"),
          fetch("/api/lookup/locations"),
        ]

        // Add additional lookups for staff users
        if (!userIsNonStaff) {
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
        if (!userIsNonStaff && clientRes && clientRes.ok) {
          const clientsData = await clientRes.json()
          setClients(Array.isArray(clientsData) ? clientsData : [])
        }
        if (!userIsNonStaff && deptRes && deptRes.ok) {
          const deptsData = await deptRes.json()
          setDepartments(Array.isArray(deptsData) ? deptsData : [])
        }
        if (!userIsNonStaff && rankRes && rankRes.ok) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role_name])

  const serviceCount = services.length

  const selectedServiceIds = useMemo(() => {
    return new Set(
      services
        .filter(service => !service.useCustomService && service.service_id)
        .map(service => service.service_id),
    )
  }, [services])

  const serviceEntryByServiceId = useMemo(() => {
    const map = new Map<string, ServiceEntry>()
    services.forEach(service => {
      if (!service.useCustomService && service.service_id) {
        map.set(service.service_id, service)
      }
    })
    return map
  }, [services])

  const setServiceSelection = useCallback(
    (serviceId: string, shouldSelect: boolean) => {
      const normalizedId = serviceId.toString()
      const existing = serviceEntryByServiceId.get(normalizedId)

      if (shouldSelect) {
        if (existing) {
          return
        }

        if (serviceCount >= MAX_SERVICES) {
          toast({
            title: "Maximum Reached",
            description: `You can add up to ${MAX_SERVICES} services per request`,
            variant: "destructive",
          })
          return
        }

        dispatchServices({ type: "add", entry: createServiceEntry({ service_id: normalizedId }) })
        return
      }

      if (!existing) {
        return
      }

      dispatchServices({ type: "remove", id: existing.id })
    },
    [serviceEntryByServiceId, serviceCount, toast],
  )

  const toggleServiceSelection = useCallback(
    (serviceId: string) => {
      const normalizedId = serviceId.toString()
      const shouldSelect = !selectedServiceIds.has(normalizedId)
      setServiceSelection(normalizedId, shouldSelect)
    },
    [selectedServiceIds, setServiceSelection],
  )

  const addServicesFromSelection = useCallback(
    (incomingServiceIds: string[]) => {
      const availableSlots = MAX_SERVICES - serviceCount
      if (availableSlots <= 0) {
        toast({
          title: "Maximum Reached",
          description: `You can add up to ${MAX_SERVICES} services per request`,
          variant: "destructive",
        })
        return
      }

      const normalizedIds = incomingServiceIds
        .map(id => id.toString())
        .filter(id => !selectedServiceIds.has(id))

      if (normalizedIds.length === 0) {
        return
      }

      const entriesToAdd = normalizedIds
        .slice(0, availableSlots)
        .map(id => createServiceEntry({ service_id: id }))

      dispatchServices({ type: "addMany", entries: entriesToAdd })

      if (normalizedIds.length > availableSlots) {
        toast({
          title: "Maximum Reached",
          description: `Only ${availableSlots} more service${availableSlots === 1 ? "" : "s"} can be added`,
          variant: "destructive",
        })
      }
    },
    [selectedServiceIds, serviceCount, toast],
  )

  const addCustomService = useCallback(() => {
    const trimmedName = customServiceName.trim()
    if (!trimmedName) {
      toast({
        title: "Service Name Required",
        description: "Please enter a service name",
        variant: "destructive",
      })
      return
    }

    if (serviceCount >= MAX_SERVICES) {
      toast({
        title: "Maximum Reached",
        description: `You can add up to ${MAX_SERVICES} services per request`,
        variant: "destructive",
      })
      return
    }

    dispatchServices({
      type: "add",
      entry: createServiceEntry({
        service_id: "",
        custom_service_name: trimmedName,
        useCustomService: true,
      }),
    })

    setCustomServiceName("")
    setShowCustomServiceInput(false)

    toast({
      title: "Custom Service Added",
      description: `"${trimmedName}" has been added to your request`,
    })
  }, [customServiceName, serviceCount, toast])

  const removeService = useCallback((id: string) => {
    dispatchServices({ type: "remove", id })
  }, [])

  const updateService = useCallback(
    (id: string, field: keyof ServiceEntry, value: ServiceEntry[keyof ServiceEntry]) => {
      dispatchServices({ type: "update", id, field, value })
    },
    [],
  )

  const clearServices = useCallback(() => {
    if (serviceCount === 0) {
      return
    }
    dispatchServices({ type: "clear" })
  }, [serviceCount])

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
      {/* Services Selection - Multi-Select Checklist Design */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="bg-primary/5 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl mb-1">Select Pest Control Services</CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose one or more services from the list below (up to {MAX_SERVICES})
              </p>
            </div>
            <div className="text-sm font-medium px-4 py-2 bg-background rounded-lg border shadow-sm">
              <span className="text-primary font-semibold">{serviceCount}</span>
              <span className="text-muted-foreground"> / {MAX_SERVICES} Selected</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Service Types Checklist */}
          {!loadingLookups && serviceTypes.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Available Pest Control Services
                </Label>
                <div className={`px-4 py-1.5 rounded-full text-sm font-semibold ${
                  serviceCount >= MAX_SERVICES 
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' 
                    : serviceCount > 0 
                      ? 'bg-primary/10 text-primary' 
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {serviceCount} / {MAX_SERVICES} selected
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mt-4">
                {serviceTypes.map((serviceType) => {
                  const isSelected = selectedServiceIds.has(serviceType.id.toString())
                  return (
                    <div
                      key={serviceType.id}
                      onClick={() => toggleServiceSelection(serviceType.id.toString())}
                      className={`
                        relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
                        ${isSelected 
                          ? 'border-primary bg-primary/5 shadow-md' 
                          : 'border-muted hover:border-primary/40 hover:bg-muted/50'
                        }
                      `}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => setServiceSelection(serviceType.id.toString(), checked === true)}
                          onClick={(event) => event.stopPropagation()}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm leading-tight">{serviceType.service_name}</p>
                          {isSelected && (
                            <p className="text-xs text-primary mt-1 font-medium">✓ Selected</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Add Custom Service Option */}
              <div className="mt-6 p-4 rounded-lg border-2 border-dashed border-amber-300 bg-amber-50 dark:bg-amber-950/20">
                <div className="flex items-start gap-3">
                  <Plus className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                      Can't find your service?
                    </h4>
                    {!showCustomServiceInput ? (
                      <div>
                        <p className="text-sm text-amber-700 dark:text-amber-200 mb-3">
                          Add a custom pest control service that's not in the list above
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowCustomServiceInput(true)}
                          className="border-amber-400 text-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Custom Service
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <Input
                            value={customServiceName}
                            onChange={(e) => setCustomServiceName(e.target.value)}
                            placeholder="e.g., Bed Bug Treatment, Snake Removal, etc..."
                            className="flex-1 border-amber-300 focus-visible:border-amber-500"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addCustomService()
                              }
                            }}
                          />
                          <Button
                            type="button"
                            onClick={addCustomService}
                            size="sm"
                            className="bg-amber-600 hover:bg-amber-700"
                          >
                            Add
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setShowCustomServiceInput(false)
                              setCustomServiceName("")
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                        <p className="text-xs text-amber-700 dark:text-amber-200">
                          💡 Press Enter or click Add to include this custom service
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : loadingLookups ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-sm text-muted-foreground">Loading available services...</p>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Circle className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No services available</p>
              <p className="text-sm mt-1">Please contact support</p>
            </div>
          )}

          {/* Selected Services - Configuration Section */}
          {serviceCount > 0 && (
            <div className="pt-6 border-t-2">
              <Label className="text-base font-semibold mb-4 flex items-center gap-2">
                <span className="h-5 w-1 bg-primary rounded-full" />
                Selected Services Configuration
                <span className="text-sm text-muted-foreground font-normal">({serviceCount} service{serviceCount !== 1 ? 's' : ''})</span>
              </Label>
              <div className="space-y-4 mt-4">
                {services.map((service, index) => {
                  const serviceInfo = serviceTypes.find(st => st.id.toString() === service.service_id)
                  return (
                    <div 
                      key={service.id}
                      className="p-5 rounded-lg border-2 border-primary/20 bg-primary/5"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="font-semibold">{serviceInfo?.service_name || service.custom_service_name}</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">Configure quantity and notes</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeService(service.id)}
                          className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Quantity */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">
                            Quantity <span className="text-destructive">*</span>
                          </Label>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-10 w-10"
                              onClick={() => {
                                const newQty = Math.max(1, service.quantity - 1)
                                updateService(service.id, 'quantity', newQty)
                              }}
                              disabled={service.quantity <= 1}
                            >
                              -
                            </Button>
                            <Input
                              type="number"
                              min="1"
                              max="999"
                              value={service.quantity}
                              onChange={(e) => updateService(service.id, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                              required
                              className="h-10 text-center font-semibold"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-10 w-10"
                              onClick={() => updateService(service.id, 'quantity', service.quantity + 1)}
                            >
                              +
                            </Button>
                          </div>
                        </div>

                        {/* Notes */}
                        <div className="space-y-2 sm:col-span-2">
                          <Label className="text-sm font-medium">
                            Service Notes <span className="text-muted-foreground font-normal">(Optional)</span>
                          </Label>
                          <Textarea
                            value={service.notes}
                            onChange={(e) => updateService(service.id, 'notes', e.target.value)}
                            placeholder="Specific details, target areas, severity, etc..."
                            rows={2}
                            className="resize-none text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quick Select Actions */}
          {serviceTypes.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const allIds = serviceTypes.map(st => st.id.toString())
                  addServicesFromSelection(allIds)
                }}
                disabled={serviceCount >= MAX_SERVICES}
                className="gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                Select All Services
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearServices}
                disabled={serviceCount === 0}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Clear All
              </Button>
            </div>
          )}

          {/* Help Text */}
          <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <span className="font-semibold">💡 Tip:</span> Check the boxes next to the services you need. 
              You can select multiple services and customize the quantity for each one below.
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
                  <SelectItem key={loc.id} value={String(loc.id)}>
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
                    <SelectItem key={client.id} value={String(client.id)}>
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
                    <SelectItem key={dept.id} value={String(dept.id)}>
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
                    <SelectItem key={rank.id} value={String(rank.id)}>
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
                    <SelectItem key={loc.id} value={String(loc.id)}>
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
