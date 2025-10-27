import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()

    // Fetch all active marketing team members
    const { data, error } = await supabase
      .from("marketing_team_members")
      .select("*, team:marketing_teams(*)")
      .eq("is_active", true)
      .order("user_name")

    if (error) throw error

    return NextResponse.json({ success: true, data: data || [] })
  } catch (error) {
    console.error("Error fetching team members:", error)
    return NextResponse.json({ error: "Failed to fetch team members" }, { status: 500 })
  }
}
