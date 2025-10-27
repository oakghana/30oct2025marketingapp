import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient()

    const { data: invoices, error } = await supabase
      .from("invoices")
      .select(`
        *,
        client:clients(name, email, phone),
        estimate:estimates_table(estimate_number),
        created_by_user:user_profiles(full_name, email)
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching invoices:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, invoices: invoices || [] })
  } catch (error: any) {
    console.error("[v0] Error in invoices API:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch invoices" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("invoices").insert(body).select().single()

    if (error) {
      console.error("[v0] Error creating invoice:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in invoice creation:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to create invoice" }, { status: 500 })
  }
}
