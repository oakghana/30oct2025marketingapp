import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient()
    const body = await request.json()

    const { requestId, assignedTo, assignedBy, notes, priority } = body

    if (!requestId || !assignedTo || !assignedBy) {
      return NextResponse.json({ error: "Missing required fields: requestId, assignedTo, assignedBy" }, { status: 400 })
    }

    // Create assignment record
    const { data: assignment, error: assignmentError } = await supabase
      .from("marketing_request_assignments")
      .insert({
        pest_request_id: requestId,
        assigned_by_user_id: assignedBy.userId,
        assigned_by_name: assignedBy.name,
        assigned_by_role: assignedBy.role,
        team_id: assignedTo.teamId,
        assignment_type: "pest_control",
        priority_level: priority || "medium",
        assignment_notes: notes,
        status: "assigned",
        assigned_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (assignmentError) throw assignmentError

    // Update pest request status
    const { error: updateError } = await supabase
      .from("pest_requests")
      .update({
        status: "assigned",
        assigned_to: assignedTo.userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)

    if (updateError) throw updateError

    // Create notification for assigned team member
    const { error: notificationError } = await supabase.from("team_assignment_notifications").insert({
      assignment_id: assignment.id,
      recipient_user_id: assignedTo.userId,
      recipient_name: assignedTo.name,
      recipient_email: assignedTo.email,
      notification_type: "new_assignment",
      notification_content: `You have been assigned a new pest control request: ${notes || "No description"}`,
      is_sent: false,
      is_read: false,
    })

    if (notificationError) console.error("Error creating notification:", notificationError)

    return NextResponse.json({ success: true, data: assignment })
  } catch (error) {
    console.error("Error assigning request:", error)
    return NextResponse.json({ error: "Failed to assign request" }, { status: 500 })
  }
}
