import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    const threshold = searchParams.get("threshold") || "30" // Days overdue threshold

    // Get current user for location filtering
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile with location and role
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("location_id, role, department_id")
      .eq("id", user.id)
      .single()

    const userLocationId = userProfile?.location_id
    const isHeadOffice = userProfile?.role === "accounts" || userProfile?.role === "marketing-head"
    const isDirectorOrHOD =
      userProfile?.role === "director" ||
      userProfile?.role === "hod" ||
      userProfile?.role === "accounts" ||
      userProfile?.role === "marketing-head"

    if (!isDirectorOrHOD) {
      return NextResponse.json({ error: "Unauthorized - Director/HOD access only" }, { status: 403 })
    }

    // Get all invoices with payments
    let query = supabase
      .from("invoices")
      .select(
        `
        id,
        invoice_number,
        total_amount,
        due_date,
        status,
        location_id,
        created_at,
        clients!invoices_client_id_fkey (
          id,
          name,
          email,
          phone,
          location
        ),
        locations!invoices_location_id_fkey (
          id,
          name,
          type
        ),
        payments (
          id,
          amount,
          payment_date
        )
      `,
      )
      .in("status", ["pending", "partially_paid"])
      .order("due_date", { ascending: true })

    // Apply location filtering for regional users
    if (!isHeadOffice && userLocationId) {
      query = query.eq("location_id", userLocationId)
    }

    const { data: invoices, error } = await query

    if (error) {
      console.error("Error fetching overdue invoices:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Calculate overdue details
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const thresholdDays = parseInt(threshold)

    const overdueInvoices = invoices
      ?.map((invoice: any) => {
        const dueDate = new Date(invoice.due_date)
        dueDate.setHours(0, 0, 0, 0)

        const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))

        const totalPaid =
          invoice.payments?.reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0) || 0
        const outstandingAmount = Number(invoice.total_amount || 0) - totalPaid

        // Count reminders sent - temporarily disabled until table is fixed
        const remindersSent = 0 // invoice.payment_reminders?.filter((r: any) => r.status === "sent").length || 0

        return {
          id: invoice.id,
          invoice_number: invoice.invoice_number,
          total_amount: invoice.total_amount,
          due_date: invoice.due_date,
          status: invoice.status,
          created_at: invoice.created_at,
          client: invoice.clients,
          location: invoice.locations,
          daysOverdue,
          totalPaid,
          outstandingAmount,
          remindersSent,
        }
      })
      .filter((inv: any) => inv.outstandingAmount > 0 && inv.daysOverdue >= thresholdDays)
      .sort((a: any, b: any) => b.daysOverdue - a.daysOverdue) || []

    // Calculate summary statistics
    const totalOverdue = overdueInvoices.reduce((sum: number, inv: any) => sum + inv.outstandingAmount, 0)
    const averageDaysOverdue =
      overdueInvoices.length > 0
        ? overdueInvoices.reduce((sum: number, inv: any) => sum + inv.daysOverdue, 0) /
          overdueInvoices.length
        : 0

    // Group by location
    const byLocation = overdueInvoices.reduce((acc: any, inv: any) => {
      const locationName = inv.location?.name || "Unknown"
      if (!acc[locationName]) {
        acc[locationName] = {
          count: 0,
          totalOverdue: 0,
          invoices: [],
        }
      }
      acc[locationName].count++
      acc[locationName].totalOverdue += inv.outstandingAmount
      acc[locationName].invoices.push(inv)
      return acc
    }, {})

    return NextResponse.json({
      invoices: overdueInvoices,
      summary: {
        totalCount: overdueInvoices.length,
        totalOverdue,
        averageDaysOverdue: Math.round(averageDaysOverdue),
        thresholdDays,
      },
      byLocation,
    })
  } catch (error: any) {
    console.error("Error in overdue invoices API:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
