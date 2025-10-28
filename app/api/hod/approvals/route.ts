import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status") || "all"

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Mock data for now - replace with actual database queries
    const mockRequests = [
      {
        id: 1,
        type: "Pest Control Request",
        requestNumber: "PCR-2025-001",
        requestedBy: "John Doe",
        requestedDate: "2025-10-25",
        description: "Urgent pest control needed at warehouse facility",
        status: "pending",
        priority: "high",
        department: "Operations",
      },
      {
        id: 2,
        type: "Meeting Request",
        requestNumber: "MTG-2025-015",
        requestedBy: "Jane Smith",
        requestedDate: "2025-10-24",
        description: "Budget planning meeting for Q1 2026",
        status: "pending",
        priority: "medium",
        department: "Finance",
      },
      {
        id: 3,
        type: "Card Request",
        requestNumber: "CRD-2025-008",
        requestedBy: "Bob Johnson",
        requestedDate: "2025-10-23",
        description: "New business cards for marketing team",
        status: "approved",
        priority: "low",
        department: "Marketing",
      },
    ]

    const filteredRequests =
      status === "all" ? mockRequests : mockRequests.filter((r) => r.status === status)

    return NextResponse.json({ requests: filteredRequests })
  } catch (error: any) {
    console.error("[v0] Error fetching HOD approvals:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const { requestId, action, comments } = body

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // TODO: Implement actual approval logic
    // For now, just returning success
    return NextResponse.json({
      success: true,
      message: `Request ${action === "approve" ? "approved" : "rejected"} successfully`,
    })
  } catch (error: any) {
    console.error("[v0] Error processing HOD approval:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
