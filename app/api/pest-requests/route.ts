import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const userRole = searchParams.get("userRole")

    const supabase = getSupabaseAdminClient()

    let query = supabase
      .from("pest_requests")
      .select(
        `
        *,
        client:clients(name, email, phone, address),
        location:locations(name, region),
        requested_by_user:user_profiles!pest_requests_requested_by_fkey(full_name, email),
        assigned_to_user:user_profiles!pest_requests_assigned_to_fkey(full_name, email),
        estimates:pest_control_estimates(id, estimate_number, status, total_amount),
        invoices:invoices(id, invoice_number, status, total_amount),
        payments:payments(id, payment_number, status, amount)
      `,
      )
      .order("created_at", { ascending: false })

    // If user is a client, only show their requests
    if (userRole === "client" && userId) {
      query = query.eq("requested_by", userId)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching pest requests:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // Transform data to include full workflow status
    const transformedData = data?.map((request) => ({
      ...request,
      workflowStatus: {
        requestSubmitted: !!request.created_at,
        marketingAssigned: !!request.assigned_to,
        estimateCreated: request.estimates && request.estimates.length > 0,
        estimateApproved: request.estimates?.some((e: any) => e.status === "approved"),
        invoiceGenerated: request.invoices && request.invoices.length > 0,
        invoiceSent: request.invoices?.some((i: any) => i.status === "sent"),
        paymentReceived: request.payments && request.payments.length > 0,
        paymentCompleted: request.payments?.some((p: any) => p.status === "completed"),
      },
    }))

    return NextResponse.json({
      success: true,
      data: transformedData,
    })
  } catch (error) {
    console.error("[v0] Error in pest requests API:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch pest requests" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("pest_requests").insert(body).select().single()

    if (error) {
      console.error("[v0] Error creating pest request:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in pest request creation:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create pest request" },
      { status: 500 },
    )
  }
}
