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

    const { data, error } = await supabaseAdmin
      .from("roles")
      .select("id, name, display_name, description")
      .order("name")

    if (error) {
      console.error("[v0] Error fetching roles:", error)
      return NextResponse.json({ error: "Failed to fetch roles" }, { status: 500 })
    }

    return NextResponse.json({ roles: data || [] })
  } catch (error) {
    console.error("[v0] Roles API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
