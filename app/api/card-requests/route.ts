import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient()

    // Fetch card requests with requester information
    const { data, error } = await supabase
      .from("card_requests")
      .select(`
        *,
        requester:user_profiles!card_requests_requested_by_fkey(
          full_name,
          email
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching card requests:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    console.error("Error in card requests API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()
    const body = await request.json()

    const { data, error } = await supabase
      .from("card_requests")
      .insert([body])
      .select()
      .single()

    if (error) {
      console.error("[v0] Error creating card request:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[v0] Error in card-requests POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
