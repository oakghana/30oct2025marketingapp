import { NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { action } = body // "claim" or "release"
    const requestId = params.id

    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    // Get current user
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile with role
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id, role_id, roles!inner(name), locations!inner(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const locationType = (userProfile.locations as any)?.type || ""
    const isHeadOfficeMarketing = ["marketing-head", "marketing-head-office"].includes(roleName)
    const isHeadOffice = locationType === "head-office" || isHeadOfficeMarketing || ["admin", "director", "hod"].includes(roleName)

    // Get the pest request
    const { data: pestRequest, error: fetchError } = await supabase
      .from("pest_requests")
      .select("id, assigned_location_id, claimed_by, is_from_non_staff")
      .eq("id", requestId)
      .single()

    if (fetchError || !pestRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    // Only non-staff requests can be claimed
    if (!pestRequest.is_from_non_staff) {
      return NextResponse.json({ error: "Only non-staff requests can be claimed" }, { status: 400 })
    }

    if (action === "claim") {
      // Check if already claimed
      if (pestRequest.claimed_by) {
        return NextResponse.json({ error: "Request already claimed by another user" }, { status: 400 })
      }

      // Regional marketing can only claim requests assigned to their location
      if (!isHeadOffice && pestRequest.assigned_location_id !== userProfile.location_id) {
        return NextResponse.json({ error: "You can only claim requests assigned to your location" }, { status: 403 })
      }

      // Claim the request
      const { error: updateError } = await supabase
        .from("pest_requests")
        .update({
          claimed_by: authUser.id,
          claimed_at: new Date().toISOString(),
          assigned_to: authUser.id, // Also set as assigned_to
        })
        .eq("id", requestId)

      if (updateError) {
        console.error("[v0] Error claiming request:", updateError)
        return NextResponse.json({ error: "Failed to claim request" }, { status: 500 })
      }

      console.log(`[v0] Request ${requestId} claimed by ${authUser.id}`)
      return NextResponse.json({ success: true, message: "Request claimed successfully" })

    } else if (action === "release") {
      // Only the person who claimed it or head office can release
      if (pestRequest.claimed_by !== authUser.id && !isHeadOffice) {
        return NextResponse.json({ error: "You can only release requests you claimed" }, { status: 403 })
      }

      // Release the request
      const { error: updateError } = await supabase
        .from("pest_requests")
        .update({
          claimed_by: null,
          claimed_at: null,
          // Keep assigned_to as is, don't clear it
        })
        .eq("id", requestId)

      if (updateError) {
        console.error("[v0] Error releasing request:", updateError)
        return NextResponse.json({ error: "Failed to release request" }, { status: 500 })
      }

      console.log(`[v0] Request ${requestId} released by ${authUser.id}`)
      return NextResponse.json({ success: true, message: "Request released successfully" })
    } else {
      return NextResponse.json({ error: "Invalid action. Use 'claim' or 'release'" }, { status: 400 })
    }
  } catch (error: any) {
    console.error("[v0] Error in claim API:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process claim action" },
      { status: 500 },
    )
  }
}
