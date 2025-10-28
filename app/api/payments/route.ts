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

    // Validate required fields
    if (!body.invoice_id || !body.amount || !body.payment_date || !body.payment_method) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Fetch the invoice to validate payment amount
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .select("id, total_amount, paid_amount, status")
      .eq("id", body.invoice_id)
      .single()

    if (invoiceError || !invoice) {
      return NextResponse.json(
        { success: false, error: "Invoice not found" },
        { status: 404 }
      )
    }

    const currentPaidAmount = invoice.paid_amount || 0
    const newPaidAmount = currentPaidAmount + body.amount
    const remainingBalance = invoice.total_amount - currentPaidAmount

    // Validate payment amount doesn't exceed remaining balance
    if (body.amount > remainingBalance + 0.01) { // Allow small floating point differences
      return NextResponse.json(
        { 
          success: false, 
          error: `Payment amount (${body.amount}) exceeds remaining balance (${remainingBalance.toFixed(2)})` 
        },
        { status: 400 }
      )
    }

    // Insert payment record
    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .insert(body)
      .select()
      .single()

    if (paymentError) {
      console.error("[v0] Error creating payment:", paymentError)
      return NextResponse.json({ success: false, error: paymentError.message }, { status: 500 })
    }

    // Update invoice paid_amount and status
    let newStatus = invoice.status
    if (newPaidAmount >= invoice.total_amount - 0.01) {
      newStatus = "paid"
    } else if (newPaidAmount > 0) {
      newStatus = "partially_paid"
    }

    const { error: updateError } = await supabase
      .from("invoices")
      .update({
        paid_amount: newPaidAmount,
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq("id", body.invoice_id)

    if (updateError) {
      console.error("[v0] Error updating invoice:", updateError)
      // Payment was created but invoice update failed - log this
      console.error("CRITICAL: Payment created but invoice not updated. Payment ID:", payment.id)
    }

    return NextResponse.json({ 
      success: true, 
      data: payment,
      invoice_status: newStatus,
      new_paid_amount: newPaidAmount
    })
  } catch (error: any) {
    console.error("[v0] Error in payment creation:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to create payment" }, { status: 500 })
  }
}
