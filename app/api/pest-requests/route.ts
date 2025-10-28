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

    let query = supabase
      .from("pest_requests")
      .select(
        `
        *,
        client:clients(name, email, phone, address),
        location:locations(name, region),
        requested_by_user:user_profiles!pest_requests_requested_by_fkey(full_name, email),
        assigned_to_user:user_profiles!pest_requests_assigned_to_fkey(full_name, email),
        requester_email,
        facility_type,
        number_of_rooms,
        custom_location_name,
        gps_latitude,
        gps_longitude
      `,
      )
      .order("created_at", { ascending: false })

    // Filter by location for regional marketing
    if (isRegionalMarketing && userLocationId) {
      query = query.eq("location_id", userLocationId)
    }

    // If user is non-staff or client, only show their requests
    if ((userRole === "non-staff" || userRole === "client") && userId) {
      query = query.eq("requested_by", userId)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching pest requests:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log("[v0] Successfully fetched", data?.length || 0, "pest requests")

    const requestsWithEstimates = await Promise.all(
      (data || []).map(async (request) => {
        const { data: estimates } = await supabase
          .from("pest_control_estimates")
          .select("id, estimate_number, status, total_amount")
          .eq("pest_request_id", request.id)

        return {
          ...request,
          estimates: estimates || [],
          workflowStatus: {
            requestSubmitted: !!request.created_at,
            marketingAssigned: !!request.assigned_to,
            estimateCreated: estimates && estimates.length > 0,
            estimateApproved: estimates?.some((e: any) => e.status === "approved"),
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
      location_id: body.location_id || null, // Made optional for non-staff users
      service_type: body.service_type, // String, not ID
      description: body.description,
      priority: body.priority,
      status: body.status || "pending",
      assigned_to: body.assigned_to || null,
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

    const { data, error } = await supabase.from("pest_requests").insert(requestData).select().single()

    if (error) {
      console.error("[v0] Error creating pest request:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log("[v0] Successfully created pest request:", data.id)
    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in pest request creation:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create pest request" },
      { status: 500 },
    )
  }
}
