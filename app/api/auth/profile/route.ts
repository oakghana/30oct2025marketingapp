import { NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET() {
  try {
    const cookieStore = await cookies()

    // Create a Supabase client with the user's session
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      },
    )

    // Get the authenticated user
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !authUser) {
      console.error("[v0] Auth error:", authError?.message)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const adminClient = getSupabaseAdminClient()

    const { data: profile, error: profileError } = await adminClient
      .from("user_profiles")
      .select(
        `
        *,
        role:roles(id, name, display_name),
        department:departments(id, name),
        location:locations(id, name)
      `,
      )
      .eq("id", authUser.id)
      .single()

    if (profileError) {
      console.error("[v0] Error fetching profile:", profileError.message)
      return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
    }

    if (!profile) {
      console.error("[v0] Profile not found for user:", authUser.id)
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    // Return the profile data
    return NextResponse.json({
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      phone: profile.phone,
      staff_number: profile.staff_number,
      role_id: profile.role_id,
      role_name: profile.role?.name || "",
      role_display_name: profile.role?.display_name || "",
      department_id: profile.department_id,
      department_name: profile.department?.name || null,
      location_id: profile.location_id,
      location_name: profile.location?.name || null,
      rank: profile.rank,
      user_type: profile.user_type,
      is_active: profile.is_active,
    })
  } catch (error) {
    console.error("[v0] Unexpected error in profile API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
