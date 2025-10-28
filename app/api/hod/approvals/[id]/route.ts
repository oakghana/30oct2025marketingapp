import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: compositeId } = await params // e.g., 'pest:123'
    const supabase = await createClient()
    const body = await request.json()
    const { action, comments } = body

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [type, rawId] = (compositeId || "").split(":")
    const table =
      type === "pest" ? "pest_requests" : type === "meeting" ? "meeting_requests" : type === "card" ? "card_requests" : type === "hotel" ? "hotel_requests" : null
    if (!table || !rawId) {
      return NextResponse.json({ error: "Invalid request id" }, { status: 400 })
    }

    const updates: any = {
      status: action === "approve" ? "approved" : "rejected",
      approved_by: user.id,
      approved_at: new Date().toISOString(),
    }
    if (comments) updates.approver_comments = comments

    const { error } = await supabase.from(table).update(updates).eq("id", rawId)
    if (error) throw error

    return NextResponse.json({
      success: true,
      message: `Request ${action === "approve" ? "approved" : "rejected"} successfully`,
    })
  } catch (error: any) {
    console.error("[v0] Error processing HOD approval:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
