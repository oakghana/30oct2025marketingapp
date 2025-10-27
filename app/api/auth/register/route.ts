import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function POST(request: Request) {
  try {
    const { email, password, full_name, phone, department_id, location_id } = await request.json()

    const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email for registered users
    })

    if (authError) {
      return NextResponse.json(
        {
          error: authError.message,
          errorDetails: {
            type: "AUTH_ERROR",
            message: authError.message,
            hint: "Please check your email and password",
          },
        },
        { status: 400 },
      )
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
    }

    // Get the "staff" role ID (default for new registrations)
    const { data: role } = await supabaseAdmin.from("roles").select("id").eq("name", "staff").single()

    // Create user profile
    const profileData = {
      id: authData.user.id,
      email,
      full_name,
      phone,
      role_id: role?.id || 7, // Default to staff role
      department_id,
      location_id,
      user_type: "staff",
      is_active: false, // Requires admin activation
    }

    const { error: profileError } = await supabaseAdmin.from("user_profiles").insert(profileData)

    if (profileError) {
      console.error("[v0] Profile creation error:", profileError)
      // Rollback: delete auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        {
          error: "Failed to create user profile",
          errorDetails: {
            type: "PROFILE_ERROR",
            message: profileError.message,
            code: profileError.code,
            hint: "Please contact your administrator",
          },
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      message: "Registration successful. Please wait for admin activation.",
      user: { email, full_name },
    })
  } catch (error: any) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        errorDetails: {
          type: "SERVER_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}
