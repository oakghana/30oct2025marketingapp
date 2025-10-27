import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromDate = searchParams.get("from")
    const toDate = searchParams.get("to")

    const supabase = await createClient()

    // Build the query to get invoices with related data
    let query = supabase
      .from("invoices")
      .select(`
        id,
        invoice_number,
        created_at,
        status,
        total_amount,
        client_id,
        estimate_id,
        client_lookup!invoices_client_id_fkey (
          client_name,
          region
        ),
        pest_control_estimates!invoices_estimate_id_fkey (
          estimate_number,
          jcr_number,
          created_by_name,
          region
        ),
        payments (
          id,
          payment_number,
          amount,
          payment_date,
          status
        )
      `)
      .order("created_at", { ascending: false })

    // Apply date filters if provided
    if (fromDate) {
      query = query.gte("created_at", fromDate)
    }
    if (toDate) {
      query = query.lte("created_at", toDate)
    }

    const { data: invoices, error } = await query

    if (error) {
      console.error("[v0] Error fetching payment summary:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform the data to match the expected format
    const summaryData =
      invoices?.map((invoice: any) => {
        const hasPayment = invoice.payments && invoice.payments.length > 0
        const payment = hasPayment ? invoice.payments[0] : null

        return {
          invoiceId: invoice.invoice_number,
          date: new Date(invoice.created_at).toLocaleDateString("en-GB"),
          client: invoice.client_lookup?.client_name || "Unknown Client",
          status: hasPayment
            ? payment.status === "completed"
              ? "PAYMENT EFFECTED"
              : "INVOICE RAISED AND SENT TO CLIENT"
            : invoice.status === "sent"
              ? "INVOICE RAISED AND SENT TO CLIENT"
              : "INVOICE RAISED",
          payment: hasPayment ? payment.amount : null,
          regionBy: invoice.pest_control_estimates?.created_by_name || invoice.client_lookup?.region || "N/A",
          estimateNumber: invoice.pest_control_estimates?.estimate_number,
          jcrNumber: invoice.pest_control_estimates?.jcr_number,
          paymentDate: payment?.payment_date,
        }
      }) || []

    return NextResponse.json({ data: summaryData })
  } catch (error: any) {
    console.error("[v0] Error in payment summary API:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
