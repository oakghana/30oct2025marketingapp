import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET() {
  try {
    const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { data, error } = await supabaseAdmin.from("departments").select("id, name").order("name")

    if (error) {
      console.error("[v0] Error fetching departments:", error)
      return NextResponse.json({ error: "Failed to fetch departments" }, { status: 500 })
    }

    return NextResponse.json({ departments: data || [] })
  } catch (error) {
    console.error("[v0] Departments API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
