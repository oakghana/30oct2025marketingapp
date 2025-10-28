import { type NextRequest, NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    // Get current user for location filtering
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    // Fetch hotel requests with requester information
    let query = supabase
      .from("hotel_requests")
      .select("*, requester:user_profiles!hotel_requests_requested_by_fkey(full_name, email, location_id)")
      .order("created_at", { ascending: false })

    // Apply location filter for regional marketing users
    if (authUser) {
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("id, location_id, roles!inner(name), locations!inner(type)")
        .eq("id", authUser.id)
        .single()

      if (userProfile) {
        const roleName = (userProfile.roles as any)?.name || ""
        const locationType = (userProfile.locations as any)?.type || ""
        const userLocationId = userProfile.location_id

        // Head office marketing roles see all locations
        const isHeadOfficeMarketing = ["marketing-head", "marketing-head-office"].includes(roleName)
        const isHeadOffice = locationType === "head-office" || isHeadOfficeMarketing || ["admin", "director", "hod"].includes(roleName)
        
        // Only regional marketing users are filtered by location
        const isRegionalMarketing = roleName === "marketing-regional" && !isHeadOffice

        // Regional marketing can only see requests from their location
        if (isRegionalMarketing && userLocationId) {
          // Filter via the requester's location
          query = query.eq("requester.location_id", userLocationId)
        }
      }
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    console.error("Error fetching hotel requests:", error)
    return NextResponse.json({ error: "Failed to fetch hotel requests" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()

    const body = await request.json()

    const { data, error } = await supabase
      .from("hotel_requests")
      .insert({
        ...body,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("Error creating hotel request:", error)
    return NextResponse.json({ error: "Failed to create hotel request" }, { status: 500 })
  }
}
