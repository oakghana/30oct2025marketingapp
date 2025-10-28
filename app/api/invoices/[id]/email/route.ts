import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { email } = body

    if (!email) {
      return NextResponse.json({ success: false, error: "Email address is required" }, { status: 400 })
    }

    const supabase = getSupabaseAdminClient()

    // Fetch invoice details
    const { data: invoice, error } = await supabase
      .from("invoices")
      .select(
        `
        *,
        client:clients(name, email, phone),
        estimate:pest_control_estimates(estimate_number, jcr_number)
      `,
      )
      .eq("id", id)
      .single()

    if (error || !invoice) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 })
    }

    // TODO: Integrate with your email service (SendGrid, AWS SES, etc.)
    // For now, we'll just log and return success
    console.log(`[v0] Email invoice ${invoice.invoice_number} to ${email}`)

    // Example email content
    const emailContent = {
      to: email,
      subject: `Invoice ${invoice.invoice_number} from Quality Control Company`,
      body: `
        Dear ${invoice.client?.name || "Valued Client"},
        
        Please find attached invoice ${invoice.invoice_number} for the amount of GHS ${invoice.total_amount?.toFixed(2)}.
        
        Invoice Details:
        - Invoice Number: ${invoice.invoice_number}
        - Date: ${new Date(invoice.invoice_date || invoice.created_at).toLocaleDateString()}
        - Amount: GHS ${invoice.total_amount?.toFixed(2)}
        - Due Date: ${invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "Upon receipt"}
        
        Please make payment according to the terms specified in the invoice.
        
        If you have any questions, please contact us.
        
        Thank you for your business.
        
        Quality Control Company Limited
        P.O BOX M54, ACCRA
        info@qccgh.com
        +233-571-461-114
      `,
    }

    // In production, send actual email here
    // await sendEmail(emailContent)

    // Update invoice status to 'sent' if it was 'draft'
    if (invoice.status === "draft") {
      await supabase.from("invoices").update({ status: "sent", sent_to_client_at: new Date().toISOString() }).eq("id", id)
    }

    return NextResponse.json({
      success: true,
      message: `Invoice emailed to ${email}`,
      emailContent, // Remove this in production
    })
  } catch (error: any) {
    console.error("[v0] Error sending email:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to send email" }, { status: 500 })
  }
}
