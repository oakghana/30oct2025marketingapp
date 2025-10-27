import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status")

    let query = supabase
      .from("invoices")
      .select(
        `
        id,
        invoice_number,
        total_amount,
        due_date,
        status,
        created_at,
        client_id,
        clients!invoices_client_id_fkey (
          id,
          name,
          email,
          phone
        ),
        payments (
          id,
          amount,
          payment_date
        )
      `,
      )
      .order("due_date", { ascending: true })

    if (status) {
      query = query.eq("status", status)
    }

    const { data: invoices, error } = await query

    if (error) {
      console.error("[v0] Error fetching invoices for reminders:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Calculate overdue days and outstanding amounts
    const today = new Date()
    const invoicesWithDetails = invoices?.map((invoice: any) => {
      const dueDate = new Date(invoice.due_date)
      const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
      const totalPaid = invoice.payments?.reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0) || 0
      const outstandingAmount = Number(invoice.total_amount || 0) - totalPaid

      return {
        ...invoice,
        daysOverdue: daysOverdue > 0 ? daysOverdue : 0,
        totalPaid,
        outstandingAmount,
        client: invoice.clients,
      }
    })

    // Filter to only show invoices with outstanding amounts
    const overdueInvoices = invoicesWithDetails?.filter((inv: any) => inv.outstandingAmount > 0) || []

    return NextResponse.json({ invoices: overdueInvoices })
  } catch (error: any) {
    console.error("[v0] Error in payment reminders API:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const { invoiceIds, reminderType, message, subject } = body

    if (!invoiceIds || !Array.isArray(invoiceIds) || invoiceIds.length === 0) {
      return NextResponse.json({ error: "Invoice IDs are required" }, { status: 400 })
    }

    const { data: invoices, error: fetchError } = await supabase
      .from("invoices")
      .select(
        `
        id,
        invoice_number,
        total_amount,
        due_date,
        clients!invoices_client_id_fkey (
          name,
          email,
          phone
        )
      `,
      )
      .in("id", invoiceIds)

    if (fetchError) {
      console.error("[v0] Error fetching invoices:", fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    // Calculate days overdue for each invoice
    const today = new Date()
    const reminders = invoices?.map((invoice: any) => {
      const dueDate = new Date(invoice.due_date)
      const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))

      return {
        invoice_id: invoice.id,
        client_name: invoice.clients?.name,
        reminder_type: reminderType,
        subject: subject || `Payment Reminder - Invoice ${invoice.invoice_number}`,
        message:
          message ||
          `Your invoice ${invoice.invoice_number} is overdue by ${daysOverdue} days. Please make payment at your earliest convenience.`,
        days_overdue: daysOverdue > 0 ? daysOverdue : 0,
        status: "pending",
        reminder_date: new Date().toISOString().split("T")[0],
      }
    })

    // Insert reminders into database
    const { data: insertedReminders, error: insertError } = await supabase
      .from("payment_reminders")
      .insert(reminders)
      .select()

    if (insertError) {
      console.error("[v0] Error inserting reminders:", insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    // TODO: Integrate with SMTP/Twilio to actually send the reminders
    // For now, we just log that reminders were created
    console.log("[v0] Payment reminders created:", insertedReminders?.length)

    return NextResponse.json({
      success: true,
      reminders: insertedReminders,
      message: `${insertedReminders?.length} reminder(s) created successfully`,
    })
  } catch (error: any) {
    console.error("[v0] Error in payment reminders POST:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
