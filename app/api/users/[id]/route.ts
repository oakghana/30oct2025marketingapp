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

    const { data: user, error } = await supabase
      .from("user_profiles")
      .update({
        first_name: body.first_name,
        last_name: body.last_name,
        full_name: `${body.first_name} ${body.last_name}`,
        phone: body.phone,
        employee_id: body.employee_id,
        department_id: body.department_id ? Number.parseInt(body.department_id) : null,
        location_id: body.location_id ? Number.parseInt(body.location_id) : null,
        rank: body.rank || null,
        role_id: body.role_id ? Number.parseInt(body.role_id) : null,
        is_active: body.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ user })
  } catch (error: any) {
    console.error("[v0] Error updating user:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
