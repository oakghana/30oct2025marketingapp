import { NextRequest, NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

/**
 * GET /api/reports/card-requests
 * Generate report data for card requests with filtering
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const status = searchParams.get("status")
    const format = searchParams.get("format") || "json"

    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, role_id, roles!inner(name), locations!inner(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const locationType = (userProfile.locations as any)?.type || ""

    let query = supabase
      .from("card_requests")
      .select(`
        *,
        requester:user_profiles!card_requests_requested_by_fkey(
          full_name,
          email,
          phone
        )
      `)
      .order("created_at", { ascending: false })

    if (startDate) query = query.gte("created_at", startDate)
    if (endDate) query = query.lte("created_at", endDate)
    if (status && status !== "all") query = query.eq("status", status)

    // Role-based filtering (card requests are usually org-wide)
    const isHeadOffice = locationType === "head-office" || ["admin", "director", "hod", "marketing-head", "marketing-head-office"].includes(roleName)

    if (!isHeadOffice) {
      query = query.eq("requested_by", authUser.id)
    }

    const { data: requests, error } = await query

    if (error) {
      console.error("[v0] Error fetching card requests for report:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (format === "csv") {
      return generateCSV(requests || [])
    }

    return NextResponse.json({
      success: true,
      data: requests || [],
      summary: {
        total: requests?.length || 0,
        by_status: getStatusSummary(requests || []),
        by_card_type: getCardTypeSummary(requests || []),
        date_range: { start: startDate, end: endDate },
      },
    })
  } catch (error) {
    console.error("[v0] Error in card requests report API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

function generateCSV(requests: any[]) {
  const headers = [
    "ID",
    "Request Date",
    "Card Type",
    "Cardholder Name",
    "Department",
    "Purpose",
    "Quantity",
    "Status",
    "Requested By",
  ]

  const rows = requests.map((req) => [
    req.id,
    new Date(req.created_at).toLocaleDateString(),
    req.card_type || "N/A",
    req.cardholder_name || "N/A",
    req.department || "N/A",
    `"${(req.purpose || "").replace(/"/g, '""')}"`,
    req.quantity || "1",
    req.status,
    req.requester?.full_name || "N/A",
  ])

  const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="card-requests-report-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}

function getStatusSummary(requests: any[]) {
  const summary: Record<string, number> = {}
  requests.forEach((req) => {
    summary[req.status] = (summary[req.status] || 0) + 1
  })
  return summary
}

function getCardTypeSummary(requests: any[]) {
  const summary: Record<string, number> = {}
  requests.forEach((req) => {
    const cardType = req.card_type || "Unknown"
    summary[cardType] = (summary[cardType] || 0) + 1
  })
  return summary
}
