import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase.from("departments").select("id, name").order("name")

    if (error) {
      console.error("[v0] Error fetching departments:", error)
      return NextResponse.json({ error: "Failed to fetch departments" }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error("[v0] Departments API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
