import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { email, password, fullName, phone, userType, staffNumber, departmentId, locationId } = await request.json()

    const supabase = await createClient()

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
    }

    const roleName = userType === "staff" ? "marketing" : "client"
    const { data: role } = await supabase.from("roles").select("id").eq("name", roleName).single()

    const profileData: any = {
      id: authData.user.id,
      email,
      full_name: fullName,
      phone,
      role_id: role?.id,
      user_type: userType,
      is_active: false, // Requires admin activation
    }

    if (userType === "staff") {
      profileData.staff_number = staffNumber
      profileData.department_id = departmentId
      profileData.location_id = locationId
    }

    const { error: profileError } = await supabase.from("user_profiles").insert(profileData)

    if (profileError) {
      console.error("[v0] Profile creation error:", profileError)
      // Rollback: delete auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: "Failed to create user profile" }, { status: 500 })
    }

    return NextResponse.json({
      message: "Registration successful. Please wait for admin activation.",
      user: { email, full_name: fullName },
    })
  } catch (error) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
