import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()

    const { data: flights, error } = await supabase
      .from("flight_requests")
      .select(
        `
        *,
        requester:user_profiles!flight_requests_requested_by_fkey(
          full_name,
          email
        )
      `,
      )
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching flight requests:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: flights || [] })
  } catch (error) {
    console.error("[v0] Error in flight-requests API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()
    const body = await request.json()

    const { data, error } = await supabase.from("flight_requests").insert([body]).select().single()

    if (error) {
      console.error("[v0] Error creating flight request:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[v0] Error in flight-requests POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
