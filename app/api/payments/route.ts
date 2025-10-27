import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const invoiceId = searchParams.get("invoice_id")

    const supabase = getSupabaseAdminClient()

    let query = supabase
      .from("payments")
      .select(`
        *,
        invoice:invoices(invoice_number, total_amount, client:clients(name, email)),
        created_by_user:user_profiles(full_name, email)
      `)
      .order("created_at", { ascending: false })

    if (invoiceId) {
      query = query.eq("invoice_id", invoiceId)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching payments:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, payments: data || [] })
  } catch (error: any) {
    console.error("[v0] Error in payments API:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch payments" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("payments").insert(body).select().single()

    if (error) {
      console.error("[v0] Error creating payment:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in payment creation:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to create payment" }, { status: 500 })
  }
}
