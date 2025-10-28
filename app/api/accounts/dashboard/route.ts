import { NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    // Get current user to determine location filtering
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile with role and location
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id, role_id, roles!inner(name), locations!inner(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const locationType = (userProfile.locations as any)?.type || ""
    
    const isRegionalAccount = roleName === "regional-account"
    const isHeadOffice =
      locationType === "head_office" ||
      ["accounts", "admin", "director"].includes(roleName)
    const userLocationId = userProfile.location_id

    // Build location filter for invoices/payments based on user role
    let invoiceQuery = supabase.from("invoices").select("total_amount, status, created_at, due_date, location_id")

    // Regional accounts can only see their location's data
    if (isRegionalAccount && !isHeadOffice && userLocationId) {
      invoiceQuery = invoiceQuery.eq("location_id", userLocationId)
    }

    const { data: allInvoices } = await invoiceQuery

    const totalInvoices = allInvoices?.length || 0
    const totalInvoiceAmount = allInvoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0

    // Get payments data - filter by location for regional accounts via invoice join
    let paymentQuery = supabase
      .from("payments")
      .select("amount, status, payment_date, created_at, invoice_id, invoices!inner(location_id)")

    if (isRegionalAccount && !isHeadOffice && userLocationId) {
      paymentQuery = paymentQuery.eq("invoices.location_id", userLocationId)
    }

    const { data: allPayments } = await paymentQuery

    const totalPayments = allPayments?.length || 0
    const totalPaidAmount =
      allPayments?.filter((p) => p.status === "completed").reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0

    // Calculate outstanding amount
    const outstandingAmount = totalInvoiceAmount - totalPaidAmount

    // Get status breakdown
    const pendingInvoices = allInvoices?.filter((inv) => inv.status === "pending").length || 0
    const paidInvoices = allInvoices?.filter((inv) => inv.status === "paid").length || 0
    const overdueInvoices =
      allInvoices?.filter((inv) => {
        if (inv.status === "overdue") return true
        if (inv.due_date && inv.status !== "paid") {
          return new Date(inv.due_date) < new Date()
        }
        return false
      }).length || 0

    // Calculate collection rate
    const collectionRate = totalInvoiceAmount > 0 ? Math.round((totalPaidAmount / totalInvoiceAmount) * 100) : 0

    // Get monthly revenue and payment trends (last 12 months)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const currentDate = new Date()
    const monthlyData: Record<string, { invoiced: number; collected: number; outstanding: number }> = {}

    // Initialize last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthKey = `${months[date.getMonth()]} ${String(date.getFullYear()).slice(2)}`
      monthlyData[monthKey] = { invoiced: 0, collected: 0, outstanding: 0 }
    }

    // Aggregate invoice amounts by month
    allInvoices?.forEach((invoice) => {
      const date = new Date(invoice.created_at)
      const monthKey = `${months[date.getMonth()]} ${String(date.getFullYear()).slice(2)}`
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].invoiced += invoice.total_amount || 0
        if (invoice.status !== "paid") {
          monthlyData[monthKey].outstanding += invoice.total_amount || 0
        }
      }
    })

    // Aggregate payment amounts by month
    allPayments?.forEach((payment) => {
      if (payment.status === "completed" && payment.payment_date) {
        const date = new Date(payment.payment_date)
        const monthKey = `${months[date.getMonth()]} ${String(date.getFullYear()).slice(2)}`
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].collected += payment.amount || 0
        }
      }
    })

    const revenueData = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      invoiced: Math.round(data.invoiced),
      collected: Math.round(data.collected),
      outstanding: Math.round(data.outstanding),
    }))

    // Invoice aging analysis (0-30, 31-60, 61-90, 90+ days)
    const today = new Date()
    const agingData = {
      current: 0, // 0-30 days
      days30: 0, // 31-60 days
      days60: 0, // 61-90 days
      days90Plus: 0, // 90+ days
    }

    allInvoices?.forEach((invoice) => {
      if (invoice.status !== "paid" && invoice.created_at) {
        const invoiceDate = new Date(invoice.created_at)
        const daysDiff = Math.floor((today.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24))
        const amount = invoice.total_amount || 0

        if (daysDiff <= 30) agingData.current += amount
        else if (daysDiff <= 60) agingData.days30 += amount
        else if (daysDiff <= 90) agingData.days60 += amount
        else agingData.days90Plus += amount
      }
    })

    const invoiceAging = [
      { period: "0-30 days", amount: Math.round(agingData.current) },
      { period: "31-60 days", amount: Math.round(agingData.days30) },
      { period: "61-90 days", amount: Math.round(agingData.days60) },
      { period: "90+ days", amount: Math.round(agingData.days90Plus) },
    ]

    // Payment status breakdown
    const paymentStatusData = [
      { status: "Paid", count: paidInvoices },
      { status: "Pending", count: pendingInvoices },
      { status: "Overdue", count: overdueInvoices },
    ]

    // Top clients by revenue - filter by location
    let clientRevenueQuery = supabase
      .from("invoices")
      .select("client_id, total_amount, location_id, clients(name)")

    if (isRegionalAccount && !isHeadOffice && userLocationId) {
      clientRevenueQuery = clientRevenueQuery.eq("location_id", userLocationId)
    }

    const { data: clientRevenue } = await clientRevenueQuery

    const clientTotals: Record<string, { name: string; amount: number }> = {}

    clientRevenue?.forEach((invoice: any) => {
      const clientId = invoice.client_id
      const clientName = invoice.clients?.name || "Unknown Client"
      const amount = invoice.total_amount || 0

      if (!clientTotals[clientId]) {
        clientTotals[clientId] = { name: clientName, amount: 0 }
      }
      clientTotals[clientId].amount += amount
    })

    const topClients = Object.values(clientTotals)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10)
      .map((client) => ({
        name: client.name,
        revenue: Math.round(client.amount),
      }))

    // Recent activity (last 7 days) - filter by location
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    let recentInvoicesQuery = supabase
      .from("invoices")
      .select("*", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgo.toISOString())

    if (isRegionalAccount && !isHeadOffice && userLocationId) {
      recentInvoicesQuery = recentInvoicesQuery.eq("location_id", userLocationId)
    }

    const { count: recentInvoices } = await recentInvoicesQuery

    let recentPaymentsQuery = supabase
      .from("payments")
      .select("*, invoices!inner(location_id)", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgo.toISOString())

    if (isRegionalAccount && !isHeadOffice && userLocationId) {
      recentPaymentsQuery = recentPaymentsQuery.eq("invoices.location_id", userLocationId)
    }

    const { count: recentPayments } = await recentPaymentsQuery

    return NextResponse.json({
      // Summary metrics
      totalInvoices,
      totalInvoiceAmount: Math.round(totalInvoiceAmount),
      totalPayments,
      totalPaidAmount: Math.round(totalPaidAmount),
      outstandingAmount: Math.round(outstandingAmount),
      collectionRate,

      // Status counts
      pendingInvoices,
      paidInvoices,
      overdueInvoices,

      // Charts data
      revenueData,
      invoiceAging,
      paymentStatusData,
      topClients,

      // Recent activity
      recentInvoices: recentInvoices || 0,
      recentPayments: recentPayments || 0,
    })
  } catch (error) {
    console.error("[v0] Error fetching accounts dashboard data:", error)
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 })
  }
}
