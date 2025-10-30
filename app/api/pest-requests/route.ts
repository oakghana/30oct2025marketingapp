import { NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const userRole = searchParams.get("userRole")

    console.log("[v0] Fetching pest requests for user:", userId, "role:", userRole)

    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    // Get current user for location filtering
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    let userLocationId: string | null = null
    let isRegionalMarketing = false

    if (authUser) {
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("id, location_id, role_id, roles!inner(name), locations!inner(type)")
        .eq("id", authUser.id)
        .single()

      if (userProfile) {
        userLocationId = userProfile.location_id
        const roleName = (userProfile.roles as any)?.name || ""
        const locationType = (userProfile.locations as any)?.type || ""
        
        // Head office marketing roles see all locations
        const isHeadOfficeMarketing = ["marketing-head", "marketing-head-office"].includes(roleName)
        const isHeadOffice = locationType === "head-office" || isHeadOfficeMarketing || ["admin", "director", "hod"].includes(roleName)
        
        // Regional marketing can only see their location's requests
        isRegionalMarketing = roleName === "marketing-regional" && !isHeadOffice

        // Will filter below if regional
      }
    }

    // Fetch basic pest requests without FK joins that may not exist yet
    let query = supabase
      .from("pest_requests")
      .select(`*`)
      .order("created_at", { ascending: false })

    // Filter by location for regional marketing
    if (isRegionalMarketing && userLocationId) {
      query = query.eq("location_id", userLocationId)
    }

    // If user is non-staff or client, only show their requests
    if ((userRole === "non-staff" || userRole === "client") && userId) {
      query = query.eq("requested_by", userId)
    }

    const { data: requests, error } = await query

    if (error) {
      console.error("[v0] Error fetching pest requests:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // Enrich with related data
    const enrichedRequests = await Promise.all(
      (requests || []).map(async (request) => {
        // Fetch client if client_id exists
        let client = null
        if (request.client_id) {
          const { data: clientData } = await supabase
            .from("clients")
            .select("name, email, phone, address")
            .eq("id", request.client_id)
            .single()
          client = clientData
        }

        // Fetch location if location_id exists
        let location = null
        if (request.location_id) {
          const { data: locationData } = await supabase
            .from("locations")
            .select("name, region")
            .eq("id", request.location_id)
            .single()
          location = locationData
        }

        // Fetch requested_by user
        let requested_by_user = null
        if (request.requested_by) {
          const { data: userData } = await supabase
            .from("user_profiles")
            .select("full_name, email, phone")
            .eq("id", request.requested_by)
            .single()
          requested_by_user = userData
        }

        // Fetch assigned_to user
        let assigned_to_user = null
        if (request.assigned_to) {
          const { data: userData } = await supabase
            .from("user_profiles")
            .select("full_name, email")
            .eq("id", request.assigned_to)
            .single()
          assigned_to_user = userData
        }

        return {
          ...request,
          client,
          location,
          requested_by_user,
          assigned_to_user,
        }
      })
    )

    console.log("[v0] Successfully fetched", enrichedRequests?.length || 0, "pest requests")

    const requestsWithEstimates = await Promise.all(
      (enrichedRequests || []).map(async (request) => {
        const { data: estimates } = await supabase
          .from("pest_control_estimates")
          .select("id, estimate_number, status, total_amount")
          .eq("pest_request_id", request.id)

        // Fetch services for this request
        const { data: services } = await supabase
          .from("pest_request_services")
          .select(`
            id,
            service_id,
            custom_service_name,
            quantity,
            notes,
            pest_services (
              id,
              name,
              category
            )
          `)
          .eq("pest_request_id", request.id)

        return {
          ...request,
          estimates: estimates || [],
          services: services || [],
          workflowStatus: {
            requestSubmitted: !!request.created_at,
            marketingAssigned: !!request.assigned_to,
            estimateCreated: estimates && estimates.length > 0,
            estimateApproved: estimates?.some((e: any) => e.status === "approved"),
            invoiceGenerated: request.workflowStatus?.invoiceGenerated || false,
            invoiceSent: request.workflowStatus?.invoiceSent || false,
            paymentReceived: request.workflowStatus?.paymentReceived || false,
            paymentCompleted: request.workflowStatus?.paymentCompleted || false,
          },
        }
      }),
    )

    return NextResponse.json({
      success: true,
      data: requestsWithEstimates,
    })
  } catch (error) {
    console.error("[v0] Error in pest requests API:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch pest requests" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log("[v0] Creating pest request with data:", body)

    const supabase = getSupabaseAdminClient()

    const requestData: any = {
      requested_by: body.requested_by,
      client_id: body.client_id || null,
      location_id: body.location_id || null,
      description: body.description,
      priority: body.priority,
      status: body.status || "pending",
      assigned_to: body.assigned_to || null,
      is_from_non_staff: body.is_from_non_staff || false,
    }

    // Add staff user fields if provided
    if (body.department_id) {
      requestData.department_id = body.department_id
    }
    if (body.custom_department_name) {
      requestData.custom_department_name = body.custom_department_name
    }
    if (body.hod_name) {
      requestData.hod_name = body.hod_name
    }
    if (body.contact_person) {
      requestData.contact_person = body.contact_person
    }
    if (body.rank_id) {
      requestData.rank_id = body.rank_id
    }
    if (body.custom_rank_name) {
      requestData.custom_rank_name = body.custom_rank_name
    }
    if (body.custom_client_name) {
      requestData.custom_client_name = body.custom_client_name
    }
    if (body.requested_service_date) {
      requestData.requested_service_date = body.requested_service_date
    }

    // Add non-staff user fields if provided
    if (body.requester_email) {
      requestData.requester_email = body.requester_email
    }
    if (body.facility_type) {
      requestData.facility_type = body.facility_type
    }
    if (body.number_of_rooms !== undefined && body.number_of_rooms !== null) {
      requestData.number_of_rooms = body.number_of_rooms
    }
    if (body.custom_location_name) {
      requestData.custom_location_name = body.custom_location_name
    }
    if (body.gps_latitude !== undefined && body.gps_latitude !== null) {
      requestData.gps_latitude = body.gps_latitude
    }
    if (body.gps_longitude !== undefined && body.gps_longitude !== null) {
      requestData.gps_longitude = body.gps_longitude
    }
    if (body.assigned_location_id) {
      requestData.assigned_location_id = body.assigned_location_id
    }

    // Create the pest request
    const { data, error } = await supabase.from("pest_requests").insert(requestData).select().single()

    if (error) {
      console.error("[v0] Error creating pest request:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log("[v0] Successfully created pest request:", data.id)

    // Insert multiple services if provided
    if (body.services && Array.isArray(body.services) && body.services.length > 0) {
      const serviceEntries = body.services.map((service: any) => ({
        pest_request_id: data.id,
        service_id: service.service_id || null,
        custom_service_name: service.custom_service_name || null,
        quantity: service.quantity || 1,
        notes: service.notes || null,
      }))

      const { error: servicesError } = await supabase
        .from("pest_request_services")
        .insert(serviceEntries)

      if (servicesError) {
        console.error("[v0] Error inserting pest request services:", servicesError)
        // Don't fail the whole request if services insert fails
        // The request is already created, just log the error
      } else {
        console.log("[v0] Successfully inserted", serviceEntries.length, "services")
      }
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in pest request creation:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create pest request" },
      { status: 500 },
    )
  }
}
