import { type NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    console.log("[v0] GET /api/users/[id] - Fetching user:", id)

    const { data: user, error } = await supabase
      .from("user_profiles")
      .select(`
        *,
        role:roles(*),
        department:departments(*),
        location:locations(*)
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("[v0] Error fetching user:", error)
      throw error
    }

    console.log("[v0] User fetched successfully:", { 
      id: user.id, 
      email: user.email,
      role_id: user.role_id,
      department_id: user.department_id,
      location_id: user.location_id
    })

    return NextResponse.json({ user })
  } catch (error: any) {
    console.error("[v0] Error fetching user:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()
    const body = await request.json()

    console.log("[v0] Updating user with data:", body)

    // Build update data object with only provided fields
    const updateData: any = {
      updated_at: new Date().toISOString(),
    }

    // Only include fields that are actually provided in the request
    if (body.full_name !== undefined) updateData.full_name = body.full_name
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.staff_number !== undefined) updateData.staff_number = body.staff_number
    if (body.department_id !== undefined) {
      updateData.department_id = body.department_id ? Number.parseInt(body.department_id) : null
    }
    if (body.location_id !== undefined) {
      updateData.location_id = body.location_id ? Number.parseInt(body.location_id) : null
    }
    if (body.rank !== undefined) updateData.rank = body.rank || null
    if (body.role_id !== undefined) {
      updateData.role_id = body.role_id ? Number.parseInt(body.role_id) : null
    }
    if (body.is_active !== undefined) updateData.is_active = body.is_active

    const { data: user, error } = await supabase
      .from("user_profiles")
      .update(updateData)
      .eq("id", id)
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

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    console.log("[v0] Deleting user:", id)

    // First, delete from auth.users (this will cascade to user_profiles due to FK)
    const { error: authError } = await supabase.auth.admin.deleteUser(id)

    if (authError) {
      console.error("[v0] Error deleting auth user:", authError)
      throw authError
    }

    console.log("[v0] User deleted successfully")

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Error deleting user:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
