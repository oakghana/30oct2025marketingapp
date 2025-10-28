import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()
    const { data, error } = await supabase
      .from("pest_requests")
      .select(`
        *,
        client:clients(name, email, phone, address),
        location:locations(name, region),
        requested_by_user:user_profiles!pest_requests_requested_by_fkey(full_name, email),
        assigned_to_user:user_profiles!pest_requests_assigned_to_fkey(full_name, email)
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Error fetching pest request:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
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
