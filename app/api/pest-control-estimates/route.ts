import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase
      .from("pest_control_estimates")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    console.error("Error fetching pest control estimates:", error)
    return NextResponse.json({ error: "Failed to fetch estimates" }, { status: 500 })
  }
}
