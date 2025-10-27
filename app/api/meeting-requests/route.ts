import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient()

    // Fetch meeting requests with requester information
    const { data, error } = await supabase
      .from("meeting_requests")
      .select(`
        *,
        requester:user_profiles!meeting_requests_requested_by_fkey(
          full_name,
          email
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching meeting requests:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    console.error("Error in meeting requests API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
