import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()
    
    // Fetch base request without location joins to avoid ambiguity
    const { data: baseRequest, error: baseError } = await supabase
      .from("pest_requests")
      .select("*")
      .eq("id", id)
      .single()

    if (baseError) {
      console.error("[v0] Error fetching pest request:", baseError)
      return NextResponse.json({ success: false, error: baseError.message }, { status: 500 })
    }

    // Fetch related data separately
    const [clientData, locationData, assignedLocationData, departmentData, rankData, requestedByData, assignedToData, claimedByData, servicesData] = await Promise.all([
      baseRequest.client_id ? supabase.from("clients").select("name, email, phone, address").eq("id", baseRequest.client_id).single() : Promise.resolve({ data: null }),
      baseRequest.location_id ? supabase.from("locations").select("name, region").eq("id", baseRequest.location_id).single() : Promise.resolve({ data: null }),
      baseRequest.assigned_location_id ? supabase.from("locations").select("name, region").eq("id", baseRequest.assigned_location_id).single() : Promise.resolve({ data: null }),
      baseRequest.department_id ? supabase.from("departments").select("name").eq("id", baseRequest.department_id).single() : Promise.resolve({ data: null }),
      baseRequest.rank_id ? supabase.from("ranks").select("name").eq("id", baseRequest.rank_id).single() : Promise.resolve({ data: null }),
      baseRequest.requested_by ? supabase.from("user_profiles").select("full_name, email, phone, role_id").eq("id", baseRequest.requested_by).single() : Promise.resolve({ data: null }),
      baseRequest.assigned_to ? supabase.from("user_profiles").select("full_name, email").eq("id", baseRequest.assigned_to).single() : Promise.resolve({ data: null }),
      baseRequest.claimed_by ? supabase.from("user_profiles").select("full_name, email").eq("id", baseRequest.claimed_by).single() : Promise.resolve({ data: null }),
      supabase.from("pest_request_services").select(`
        id,
        service_id,
        custom_service_name,
        quantity,
        notes,
        pest_services(id, name, category)
      `).eq("pest_request_id", id)
    ])

    const enrichedData = {
      ...baseRequest,
      client: clientData.data,
      location: locationData.data,
      assigned_location: assignedLocationData.data,
      department: departmentData.data,
      rank: rankData.data,
      requested_by_user: requestedByData.data,
      assigned_to_user: assignedToData.data,
      claimed_by_user: claimedByData.data,
      services: servicesData.data || []
    }

    return NextResponse.json({ success: true, data: enrichedData })
  } catch (error: any) {
    console.error("[v0] Error in pest request fetch:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("pest_requests").update(body).eq("id", id).select().single()

    if (error) {
      console.error("[v0] Error updating pest request:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in pest request update:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    const { data: existing, error: fetchError } = await supabase
      .from("pest_requests")
      .select("status")
      .eq("id", id)
      .single()

    if (fetchError) {
      console.error("[v0] Error fetching pest request before delete:", fetchError)
      return NextResponse.json({ success: false, error: fetchError.message }, { status: 500 })
    }

    const status = existing?.status?.toLowerCase()
    if (status && ["approved", "completed"].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Approved or completed requests cannot be deleted" },
        { status: 400 },
      )
    }

    const { error } = await supabase.from("pest_requests").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting pest request:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Error in pest request deletion:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
