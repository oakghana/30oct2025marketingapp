import { NextResponse } from "next/server"
import { getSupabaseAdminClient, getSupabaseServerClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const invoiceId = searchParams.get("invoice_id")

    // Get authenticated user
    const sessionSupabase = await getSupabaseServerClient()
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const supabase = getSupabaseAdminClient()

    // Get user profile with role and location
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id, role:roles(name), location:locations(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ success: false, error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.role as any)?.name || ""
    const locationType = (userProfile.location as any)?.type || ""
    const isHeadOffice =
      locationType === "head-office" || ["accounts", "admin", "director", "hod", "marketing-head"].includes(roleName)
    const userLocationId = userProfile.location_id

    // First, get invoices filtered by location if needed
    let invoiceQuery = supabase.from("invoices").select("id").eq("status", "approved")

    if (!isHeadOffice && userLocationId) {
      invoiceQuery = invoiceQuery.eq("location_id", userLocationId)
    }

    if (invoiceId) {
      invoiceQuery = invoiceQuery.eq("id", invoiceId)
    }

    const { data: invoices, error: invoicesError } = await invoiceQuery

    if (invoicesError) {
      console.error("[v0] Error fetching invoices:", invoicesError)
      return NextResponse.json({ success: false, error: invoicesError.message }, { status: 500 })
    }

    if (!invoices || invoices.length === 0) {
      return NextResponse.json({ success: true, payments: [] })
    }

    const invoiceIds = invoices.map((inv) => inv.id)

    // Now get payments for these invoices
    let query = supabase
      .from("payments")
      .select(`
        *,
        invoice:invoices(
          invoice_number, 
          total_amount, 
          location_id,
          client:clients(name, email),
          location:locations(name)
        ),
        created_by_user:user_profiles(full_name, email)
      `)
      .in("invoice_id", invoiceIds)
      .order("created_at", { ascending: false })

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
