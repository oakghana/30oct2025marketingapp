import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient()

    const { data: users, error } = await supabase
      .from("user_profiles")
      .select(`
        *,
        role:roles(name, display_name),
        department:departments(name),
        location:locations(name, region)
      `)
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json({ users: users || [] })
  } catch (error: any) {
    console.error("[v0] Error fetching users:", error)
    return NextResponse.json({ error: error.message, users: [] }, { status: 500 })
  }
}
