import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    // Fetch invoice with all related data
    const { data: invoice, error } = await supabase
      .from("invoices")
      .select(`
        *,
        client:clients(name, email, phone, address),
        estimate:pest_control_estimates(estimate_number, jcr_number),
        location:locations(name, region),
        prepared_by_user:user_profiles!invoices_prepared_by_fkey(full_name)
      `)
      .eq("id", id)
      .single()

    if (error || !invoice) {
      console.error("[v0] Error fetching invoice:", error)
      return NextResponse.json({ success: false, error: error?.message || "Invoice not found" }, { status: 404 })
    }

    // Fetch invoice line items separately
    const { data: lineItems, error: lineItemsError } = await supabase
      .from("invoice_line_items")
      .select("*")
      .eq("invoice_id", id)
      .order("id")

    if (lineItemsError) {
      console.error("Error fetching line items:", lineItemsError)
    }

    // Attach line items to invoice
    const invoiceWithItems = {
      ...invoice,
      line_items: lineItems || [],
    }

    return NextResponse.json({ success: true, invoice: invoiceWithItems })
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
