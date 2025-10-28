import { NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    // Get user profile with location
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id, roles!inner(name), locations!inner(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const locationType = (userProfile.locations as any)?.type || ""
    
    const isRegionalMarketing = roleName === "regional-marketing"
    const isHeadOffice =
      locationType === "head_office" || ["marketing-head", "marketing-head-office", "admin", "director"].includes(roleName)
    const userLocationId = userProfile.location_id

    // Build query with location filter for regional marketing
    let requestQuery = supabase.from("pest_requests").select("id, status").eq("requested_by", userProfile.id)

    if (isRegionalMarketing && !isHeadOffice && userLocationId) {
      requestQuery = requestQuery.eq("location_id", userLocationId)
    }

    const { data: requests } = await requestQuery

    const myRequests = requests?.length || 0
    const pendingRequests = requests?.filter((r) => r.status === "pending" || r.status === "submitted").length || 0
    const approvedRequests = requests?.filter((r) => r.status === "approved").length || 0

    return NextResponse.json({
      myRequests,
      pendingRequests,
      approvedRequests,
    })
  } catch (error) {
    console.error("Error fetching staff stats:", error)
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  }
}
