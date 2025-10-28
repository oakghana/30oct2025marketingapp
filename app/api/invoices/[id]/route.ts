import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()
    const { data, error } = await supabase
      .from("invoices")
      .select(`
        *,
        client:clients(name, email, phone, address),
        estimate:estimates_table(estimate_number, total_amount),
        created_by_user:user_profiles(full_name, email),
        invoice_line_items(*)
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Error fetching invoice:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in invoice fetch:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("invoices").update(body).eq("id", id).select().single()

    if (error) {
      console.error("[v0] Error updating invoice:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in invoice update:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    const { error } = await supabase.from("invoices").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting invoice:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Error in invoice deletion:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
