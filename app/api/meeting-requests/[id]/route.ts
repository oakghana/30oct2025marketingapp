import { NextRequest, NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

/**
 * GET /api/meeting-requests/[id]
 * Fetch a single meeting request with full details
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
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
      .select("id, location_id, role_id, roles!inner(name), locations!inner(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const locationType = (userProfile.locations as any)?.type || ""
    const userLocationId = userProfile.location_id

    const { data: meetingRequest, error } = await supabase
      .from("meeting_requests")
      .select(`
        *,
        requester:user_profiles!meeting_requests_requested_by_fkey(
          id,
          full_name,
          email,
          phone,
          location_id
        )
      `)
      .eq("id", params.id)
      .single()

    if (error || !meetingRequest) {
      console.error("[v0] Error fetching meeting request:", error)
      return NextResponse.json({ error: "Meeting request not found" }, { status: 404 })
    }

    const isHeadOfficeMarketing = ["marketing-head", "marketing-head-office"].includes(roleName)
    const isHeadOffice = locationType === "head-office" || isHeadOfficeMarketing || ["admin", "director", "hod"].includes(roleName)
    const isRegionalMarketing = roleName === "marketing-regional" && !isHeadOffice
    const isOwner = meetingRequest.requested_by === authUser.id

    if (isRegionalMarketing) {
      const requesterLocationId = (meetingRequest.requester as any)?.location_id
      if (requesterLocationId !== userLocationId) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }
    } else if (!isHeadOffice && !isOwner) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    return NextResponse.json({ success: true, data: meetingRequest })
  } catch (error) {
    console.error("[v0] Error in GET meeting request by ID:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * PATCH /api/meeting-requests/[id]
 * Update a meeting request
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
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

    const isHeadOfficeMarketing = ["marketing-head", "marketing-head-office"].includes(roleName)
    const isHeadOffice = locationType === "head-office" || isHeadOfficeMarketing || ["admin", "director", "hod"].includes(roleName)

    const { data: existingRequest } = await supabase
      .from("meeting_requests")
      .select("requested_by")
      .eq("id", params.id)
      .single()

    if (!existingRequest) {
      return NextResponse.json({ error: "Meeting request not found" }, { status: 404 })
    }

    const isOwner = existingRequest.requested_by === authUser.id

    if (!isHeadOffice && !isOwner) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const body = await request.json()

    const { data, error } = await supabase
      .from("meeting_requests")
      .update(body)
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error updating meeting request:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[v0] Error in PATCH meeting request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * DELETE /api/meeting-requests/[id]
 * Delete a meeting request (soft delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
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

    const isHeadOffice = locationType === "head-office" || ["admin", "director", "hod"].includes(roleName)

    if (!isHeadOffice) {
      return NextResponse.json({ error: "Access denied. Only admins can delete requests." }, { status: 403 })
    }

    const { data, error } = await supabase
      .from("meeting_requests")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error deleting meeting request:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: "Meeting request not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: "Meeting request cancelled successfully" })
  } catch (error) {
    console.error("[v0] Error in DELETE meeting request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
