import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()

    // Fetch hotel requests with requester information
    const { data, error } = await supabase
      .from("hotel_requests")
      .select("*, requester:user_profiles!hotel_requests_requested_by_fkey(full_name, email)")
      .order("created_at", { ascending: false })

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
