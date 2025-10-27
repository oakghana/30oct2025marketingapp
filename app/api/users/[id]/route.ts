import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdminClient()

    const { data: user, error } = await supabase
      .from("user_profiles")
      .select(`
        *,
        role:roles(*),
        department:departments(*),
        location:locations(*)
      `)
      .eq("id", params.id)
      .single()

    if (error) throw error

    return NextResponse.json({ user })
  } catch (error: any) {
    console.error("[v0] Error fetching user:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdminClient()
    const body = await request.json()

    console.log("[v0] Updating user with data:", body)

    const updateData: any = {
      full_name: body.full_name,
      phone: body.phone,
      staff_number: body.staff_number,
      department_id: body.department_id ? Number.parseInt(body.department_id) : null,
      location_id: body.location_id ? Number.parseInt(body.location_id) : null,
      rank: body.rank || null,
      role_id: body.role_id ? Number.parseInt(body.role_id) : null,
      is_active: body.is_active,
      updated_at: new Date().toISOString(),
    }

    const { data: user, error } = await supabase
      .from("user_profiles")
      .update(updateData)
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error updating user:", error)
      throw error
    }

    console.log("[v0] User updated successfully:", user)

    return NextResponse.json({ user })
  } catch (error: any) {
    console.error("[v0] Error updating user:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
