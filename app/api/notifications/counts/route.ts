import { type NextRequest, NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const roleName = searchParams.get("role")

    const adminClient = getSupabaseAdminClient()

    // Initialize counts
    const counts = {
      pestRequests: 0,
      meetingRequests: 0,
      cardRequests: 0,
      flightRequests: 0,
      hotelRequests: 0,
      approvals: 0,
      estimates: 0,
      notifications: 0,
    }

    // Count pest requests created by the logged-in user
    try {
      const { count: pestCount } = await adminClient
        .from("pest_requests")
        .select("*", { count: "exact", head: true })
        .eq("requested_by", user.id)

      counts.pestRequests = pestCount || 0
    } catch (error) {
      console.error("Error counting pest requests:", error)
    }

    // Count meeting requests created by the logged-in user
    try {
      const { count: meetingCount } = await adminClient
        .from("meeting_requests")
        .select("*", { count: "exact", head: true })
        .eq("requested_by", user.id)

      counts.meetingRequests = meetingCount || 0
    } catch (error) {
      console.error("Error counting meeting requests:", error)
    }

    // Count card requests created by the logged-in user
    try {
      const { count: cardCount } = await adminClient
        .from("card_requests")
        .select("*", { count: "exact", head: true })
        .eq("requested_by", user.id)

      counts.cardRequests = cardCount || 0
    } catch (error) {
      console.error("Error counting card requests:", error)
    }

    // Count flight requests created by the logged-in user
    try {
      const { count: flightCount } = await adminClient
        .from("flight_requests")
        .select("*", { count: "exact", head: true })
        .eq("requested_by", user.id)

      counts.flightRequests = flightCount || 0
    } catch (error) {
      console.error("Error counting flight requests:", error)
    }

    // Count hotel requests created by the logged-in user
    try {
      const { count: hotelCount } = await adminClient
        .from("hotel_requests")
        .select("*", { count: "exact", head: true })
        .eq("requested_by", user.id)

      counts.hotelRequests = hotelCount || 0
    } catch (error) {
      console.error("Error counting hotel requests:", error)
    }

    // Count pending approvals for marketing head office only
    // Currently no approval workflow is implemented, so always return 0
    // TODO: Implement proper approval workflow with approval_workflow table
    if (roleName === "marketing-head-office") {
      counts.approvals = 0
    }

    // Count unread notifications
    try {
      const { count: notifCount } = await adminClient
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false)

      counts.notifications = notifCount || 0
    } catch (error) {
      console.error("Error counting notifications:", error)
    }

    return NextResponse.json({ success: true, counts })
  } catch (error) {
    console.error("Error fetching notification counts:", error)
    return NextResponse.json({ error: "Failed to fetch counts" }, { status: 500 })
  }
}
