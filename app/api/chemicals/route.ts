import { NextResponse } from "next/server"
import { getSupabaseAdminClient, getSupabaseServerClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    // Get authenticated user
    const sessionSupabase = await getSupabaseServerClient()
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const supabase = getSupabaseAdminClient()

    // Get user profile with role and location
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id, role:roles(name), location:locations(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ success: false, error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.role as any)?.name || ""
    const locationType = (userProfile.location as any)?.type || ""
    const isHeadOffice =
      locationType === "head-office" || ["accounts", "admin", "director", "hod", "marketing-head"].includes(roleName)

    let query = supabase.from("chemicals").select("*").order("created_at", { ascending: false })

    // Note: Chemicals are company-wide, but if you want location filtering, add:
    // if (!isHeadOffice && userProfile.location_id) {
    //   query = query.eq("location_id", userProfile.location_id)
    // }
    // For now, chemicals are visible to all accounts staff

    const { data: chemicals, error } = await supabase
      .from("chemicals")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching chemicals:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, chemicals: chemicals || [] })
  } catch (error: any) {
    console.error("[v0] Error in chemicals API:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch chemicals" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("chemicals").insert(body).select().single()

    if (error) {
      console.error("[v0] Error creating chemical:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in chemical creation:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to create chemical" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updates } = body
    const supabase = getSupabaseAdminClient()

    const { data, error } = await supabase.from("chemicals").update(updates).eq("id", id).select().single()

    if (error) {
      console.error("[v0] Error updating chemical:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in chemical update:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to update chemical" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ success: false, error: "Chemical ID is required" }, { status: 400 })
    }

    const supabase = getSupabaseAdminClient()

    const { error } = await supabase.from("chemicals").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting chemical:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Error in chemical deletion:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to delete chemical" }, { status: 500 })
  }
}
