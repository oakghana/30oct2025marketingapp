import { NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    const normalizedEmail = email.toLowerCase().trim()

    console.log("[v0] Login attempt for:", normalizedEmail)

    const supabase = await createClient()

    // Authenticate with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    })

    if (authError) {
      console.log("[v0] Auth error:", authError.message)

      return NextResponse.json(
        {
          error: "Authentication failed",
          errorDetails: {
            type: "AUTH_ERROR",
            code: authError.code || "auth_error",
            message: authError.message,
            field: "credentials",
            hint: "Please check your email and password. If you're a new user, contact your administrator to activate your account.",
          },
        },
        { status: 401 },
      )
    }

    console.log("[v0] Auth successful for user:", authData.user.id)

    const supabaseAdmin = getSupabaseAdminClient()

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("user_profiles")
      .select(`
        *,
        roles(
          id,
          name,
          display_name
        )
      `)
      .eq("id", authData.user.id)
      .limit(1)
      .maybeSingle()

    if (profileError) {
      console.log("[v0] Profile fetch error:", profileError.message)

      return NextResponse.json(
        {
          error: "Profile not found",
          errorDetails: {
            type: "PROFILE_ERROR",
            code: profileError.code,
            message: profileError.message,
            field: "user_profiles",
            hint: "Your account exists but has no profile. Please contact your administrator to set up your profile.",
          },
        },
        { status: 404 },
      )
    }

    if (!profile) {
      console.log("[v0] Profile not found for user:", authData.user.id)

      return NextResponse.json(
        {
          error: "Profile not found",
          errorDetails: {
            type: "PROFILE_ERROR",
            code: "profile_not_found",
            message: "Cannot read properties of null (reading 'email')",
            field: "user_profiles",
            hint: "Your account exists but has no profile. Please contact your administrator to set up your profile.",
          },
        },
        { status: 404 },
      )
    }

    console.log("[v0] Profile loaded successfully for:", profile.email)

    const roleName = profile.roles?.name || "staff" // Default to staff if no role found

    // Return complete user data from database with role name
    const userData = {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      phone: profile.phone,
      staff_number: profile.staff_number,
      role_id: profile.role_id,
      role: roleName, // Add role name for frontend routing
      department_id: profile.department_id,
      location_id: profile.location_id,
      rank: profile.rank,
      user_type: profile.user_type,
      head_of_department_id: profile.head_of_department_id,
      is_active: profile.is_active,
    }

    console.log("[v0] Login successful with role:", roleName, "for:", userData.email)

    return NextResponse.json({ user: userData })
  } catch (error: any) {
    console.error("[v0] Login error:", error)

    return NextResponse.json(
      {
        error: "Internal server error",
        errorDetails: {
          type: "SERVER_ERROR",
          code: error?.code || "internal_error",
          message: error?.message || "An unexpected error occurred",
          hint: "Please try again. If the problem persists, contact your system administrator.",
        },
      },
      { status: 500 },
    )
  }
}
