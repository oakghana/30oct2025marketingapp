import { NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { getSupabaseAdminClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

// Simple in-memory cache for profiles (5 minute TTL)
const profileCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

export async function GET() {
  const startTime = Date.now()
  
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

    // Check cache first
    const cached = profileCache.get(authUser.id)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`[v0] Profile cache hit for user: ${authUser.id} (${Date.now() - startTime}ms)`)
      return NextResponse.json(cached.data)
    }

    const adminClient = getSupabaseAdminClient()

    const { data: profile, error: profileError } = await adminClient
      .from("user_profiles")
      .select(
        `
        id,
        email,
        full_name,
        phone,
        staff_number,
        role_id,
        department_id,
        location_id,
        rank,
        user_type,
        is_active,
        role:roles(id, name, display_name),
        department:departments(id, name),
        location:locations(id, name)
      `,
      )
      .eq("id", authUser.id)
      .limit(1)
      .maybeSingle()

    if (profileError) {
      console.error("[v0] Error fetching profile:", profileError.message)
      return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
    }

    if (!profile) {
      console.error("[v0] Profile not found for user:", authUser.id)
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    // Prepare the response data
    const role = Array.isArray(profile.role) ? profile.role[0] : profile.role
    const department = Array.isArray(profile.department) ? profile.department[0] : profile.department
    const location = Array.isArray(profile.location) ? profile.location[0] : profile.location

    const responseData = {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      phone: profile.phone,
      staff_number: profile.staff_number,
      role_id: profile.role_id,
      role_name: role?.name || "",
      role_display_name: role?.display_name || "",
      department_id: profile.department_id,
      department_name: department?.name || null,
      location_id: profile.location_id,
      location_name: location?.name || null,
      rank: profile.rank,
      user_type: profile.user_type,
      is_active: profile.is_active,
    }

    // Cache the profile
    profileCache.set(authUser.id, {
      data: responseData,
      timestamp: Date.now(),
    })

    // Clean up old cache entries (keep cache size manageable)
    if (profileCache.size > 1000) {
      const now = Date.now()
      for (const [key, value] of profileCache.entries()) {
        if (now - value.timestamp > CACHE_TTL) {
          profileCache.delete(key)
        }
      }
    }

    const duration = Date.now() - startTime
    console.log(`[v0] Profile fetched from DB for user: ${authUser.id} (${duration}ms)`)

    return NextResponse.json(responseData)
  } catch (error) {
    console.error("[v0] Unexpected error in profile API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
