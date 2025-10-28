import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const adminSupabase = getSupabaseAdminClient()
    const userSupabase = await createClient()

    // Get current user for location filtering
    const {
      data: { user },
    } = await userSupabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile with location and role
    const { data: userProfile } = await adminSupabase
      .from("user_profiles")
      .select("id, location_id, role_id, roles!inner(name)")
      .eq("id", user.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const userLocationId = userProfile.location_id
    
    // Head office accounts can see all locations
    const isHeadOfficeAccounts = ["accounts", "admin", "director"].includes(roleName)

    // Fetch estimates with related data
    let query = adminSupabase
      .from("pest_control_estimates")
      .select(`
        id,
        estimate_number,
        jcr_number,
        client_id,
        client_name,
        client_email,
        client_phone,
        discount_percentage,
        commission_rate,
        total_cost as total_amount,
        status,
        sent_to_accounts,
        created_at,
        created_by,
        chemicals_used,
        request_id,
        pest_requests!pest_control_estimates_request_id_fkey(
          id,
          request_number,
          location_id,
          service_type,
          locations!pest_requests_location_id_fkey(
            id,
            name,
            region,
            type
          )
        ),
        user_profiles!pest_control_estimates_created_by_fkey(
          full_name,
          location_id,
          locations!user_profiles_location_id_fkey(
            id,
            name,
            region,
            type
          )
        )
      `)
      .eq("sent_to_accounts", true)
      .neq("status", "invoiced")
      .order("created_at", { ascending: false })

    // Regional accounts: filter by location
    if (!isHeadOfficeAccounts && userLocationId) {
      // We need to filter by the estimate creator's location or pest request location
      // Since we can't filter on joined tables directly, we'll fetch all and filter in memory
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching pest control estimates:", error)
      throw error
    }

    // Apply location filtering for regional accounts
    let filteredData = data || []
    
    if (!isHeadOfficeAccounts && userLocationId) {
      filteredData = filteredData.filter((estimate) => {
        // Check pest request location
        const pestRequestLocation = Array.isArray(estimate.pest_requests)
          ? estimate.pest_requests[0]?.location_id
          : estimate.pest_requests?.location_id

        // Check creator location
        const creatorLocation = Array.isArray(estimate.user_profiles)
          ? estimate.user_profiles[0]?.location_id
          : estimate.user_profiles?.location_id

        return pestRequestLocation === userLocationId || creatorLocation === userLocationId
      })
    }

    // Enhance data with location information
    const enhancedData = filteredData.map((estimate) => {
      const pestRequest = Array.isArray(estimate.pest_requests)
        ? estimate.pest_requests[0]
        : estimate.pest_requests

      const creator = Array.isArray(estimate.user_profiles)
        ? estimate.user_profiles[0]
        : estimate.user_profiles

      const location = pestRequest?.locations || creator?.locations

      return {
        ...estimate,
        location_id: pestRequest?.location_id || creator?.location_id,
        location_name: location?.name || "Unknown",
        location_region: location?.region || "",
        location_type: location?.type || "",
        request_number: pestRequest?.request_number || "",
        service_type: pestRequest?.service_type || "",
        created_by_name: creator?.full_name || "Unknown",
      }
    })

    console.log(
      `[v0] Fetched ${enhancedData.length} pest control estimates for user role: ${roleName}, isHeadOffice: ${isHeadOfficeAccounts}`,
    )

    return NextResponse.json({
      success: true,
      data: enhancedData,
      userRole: roleName,
      isHeadOffice: isHeadOfficeAccounts,
      userLocation: userLocationId,
    })
  } catch (error) {
    console.error("[v0] Error fetching pest control estimates:", error)
    return NextResponse.json({ error: "Failed to fetch estimates" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminSupabase = getSupabaseAdminClient()
    const userSupabase = await createClient()

    // Get current user
    const {
      data: { user },
    } = await userSupabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      pest_request_id,
      jcr_number,
      client_name,
      client_email,
      client_phone,
      discount_percentage = 0,
      commission_rate = 0,
      total_cost,
      chemicals_used = [],
      notes = "",
      sent_to_accounts = false,
      status = "draft",
    } = body

    // Validation
    if (!jcr_number) {
      return NextResponse.json({ error: "JCR number is required" }, { status: 400 })
    }

    if (!chemicals_used || chemicals_used.length === 0) {
      return NextResponse.json({ error: "At least one chemical/service item is required" }, { status: 400 })
    }

    // Generate estimate number
    const estimateNumber = `EST-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`

    // Create estimate
    const { data: estimate, error } = await adminSupabase
      .from("pest_control_estimates")
      .insert({
        estimate_number: estimateNumber,
        jcr_number,
        request_id: pest_request_id,
        client_name,
        client_email,
        client_phone,
        discount_percentage,
        commission_rate,
        total_cost,
        chemicals_used,
        notes,
        sent_to_accounts,
        status,
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error creating estimate:", error)
      throw error
    }

    console.log("[v0] Created estimate:", estimate.estimate_number)

    return NextResponse.json({
      success: true,
      data: estimate,
      message: "Estimate created successfully",
    })
  } catch (error) {
    console.error("[v0] Error in POST pest-control-estimates:", error)
    return NextResponse.json({ error: "Failed to create estimate" }, { status: 500 })
  }
}
