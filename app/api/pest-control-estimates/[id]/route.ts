import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const adminSupabase = getSupabaseAdminClient()
    const userSupabase = await createClient()

    // Get current user
    const {
      data: { user },
    } = await userSupabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params

    // Fetch estimate with related data
    const { data: estimate, error } = await adminSupabase
      .from("pest_control_estimates")
      .select(
        `
        *,
        pest_requests!pest_control_estimates_request_id_fkey(
          id,
          request_number,
          location_id,
          service_type,
          locations!pest_requests_location_id_fkey(
            id,
            name,
            region,
            type
          )
        )
      `,
      )
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Error fetching estimate:", error)
      throw error
    }

    if (!estimate) {
      return NextResponse.json({ error: "Estimate not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: estimate,
    })
  } catch (error) {
    console.error("[v0] Error in GET single estimate:", error)
    return NextResponse.json({ error: "Failed to fetch estimate" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const adminSupabase = getSupabaseAdminClient()
    const userSupabase = await createClient()

    // Get current user
    const {
      data: { user },
    } = await userSupabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params
    const body = await request.json()

    const {
      jcr_number,
      discount_percentage,
      commission_rate,
      total_cost,
      chemicals_used,
      notes,
      sent_to_accounts,
      status,
    } = body

    // Update estimate
    const { data: estimate, error } = await adminSupabase
      .from("pest_control_estimates")
      .update({
        jcr_number,
        discount_percentage,
        commission_rate,
        total_cost,
        chemicals_used,
        notes,
        sent_to_accounts,
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error updating estimate:", error)
      throw error
    }

    console.log("[v0] Updated estimate:", estimate.estimate_number)

    return NextResponse.json({
      success: true,
      data: estimate,
      message: "Estimate updated successfully",
    })
  } catch (error) {
    console.error("[v0] Error in PATCH estimate:", error)
    return NextResponse.json({ error: "Failed to update estimate" }, { status: 500 })
  }
}
