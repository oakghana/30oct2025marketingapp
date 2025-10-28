"use server"

import { getSupabaseAdminClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createUserWithAuth(userData: {
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber?: string
  employeeId?: string
  userType: string
  workflowRole?: string
  location?: string
  department?: string
  rank?: string
  hodId?: string
  permissions: {
    canApproveRequests: boolean
    canProcessRequests: boolean
    canInvoice: boolean
    canAdmin: boolean
  }
}) {
  try {
    console.log("[v0] Starting user creation for:", userData.email)
    const supabase = getSupabaseAdminClient()

    // Step 1: Create auth user using admin API
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true, // Auto-confirm email
    })

    if (authError) {
      console.error("[v0] Auth user creation error:", authError)
      return { success: false, error: authError.message }
    }

    if (!authData.user) {
      return { success: false, error: "Failed to create auth user" }
    }

    console.log("[v0] Auth user created:", authData.user.id)

    let roleId = null
    let roleName = null
    if (userData.workflowRole) {
      // workflowRole comes in as an ID string, so convert it to number
      roleId = Number.parseInt(userData.workflowRole)
      
      // Also fetch the role name to determine user_type
      const { data: roleData, error: roleError } = await supabase
        .from("roles")
        .select("name")
        .eq("id", roleId)
        .single()

      if (roleError) {
        console.error("[v0] Role lookup error:", roleError)
      } else {
        roleName = roleData?.name
        console.log("[v0] Found role_id:", roleId, "role name:", roleName)
      }
    }

    let locationId = null
    if (userData.location) {
      const { data: locationData, error: locError } = await supabase
        .from("locations")
        .select("id")
        .eq("id", Number.parseInt(userData.location))
        .single()

      if (locError) {
        console.error("[v0] Location lookup error:", locError)
      } else {
        locationId = locationData?.id
        console.log("[v0] Found location_id:", locationId)
      }
    }

    let departmentId = null
    if (userData.department) {
      const { data: deptData, error: deptError } = await supabase
        .from("departments")
        .select("id")
        .eq("id", Number.parseInt(userData.department))
        .single()

      if (deptError) {
        console.error("[v0] Department lookup error:", deptError)
      } else {
        departmentId = deptData?.id
        console.log("[v0] Found department_id:", departmentId)
      }
    }

    const profileData = {
      id: authData.user.id, // Use auth user ID as primary key
      email: userData.email,
      full_name: `${userData.firstName} ${userData.lastName}`, // Combine first and last name
      phone: userData.phoneNumber || null,
      staff_number: userData.employeeId || null,
      // Determine user_type: if we have the role name, use it; otherwise use userData.userType; default to 'staff'
      user_type: roleName === "non-staff" ? "non-staff" : (userData.userType || "staff"),
      role_id: roleId,
      location_id: locationId,
      department_id: departmentId,
      rank: userData.rank || null, // rank is a text field, not a foreign key
      head_of_department_id: userData.hodId || null,
      is_active: true,
    }

    console.log("[v0] Creating user profile with data:", profileData)

    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .insert(profileData)
      .select()
      .single()

    if (profileError) {
      console.error("[v0] Profile creation error:", profileError)
      // Rollback: Delete auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      return { success: false, error: `Profile creation failed: ${profileError.message}` }
    }

    console.log("[v0] User profile created successfully:", profile.id)

    // Revalidate the users page
    revalidatePath("/dashboard/admin/users")

    return {
      success: true,
      data: {
        authId: authData.user.id,
        profileId: profile.id,
      },
    }
  } catch (error: any) {
    console.error("[v0] User creation error:", error)
    return { success: false, error: error.message || "Failed to create user" }
  }
}

export async function updateUserProfile(
  userId: string,
  updates: {
    firstName?: string
    lastName?: string
    phoneNumber?: string
    employeeId?: string
    location?: string
    department?: string
    rank?: string
    role?: string
    isActive?: boolean
  },
) {
  try {
    console.log("[v0] Updating user profile:", userId)
    const supabase = getSupabaseAdminClient()

    const updateData: any = {}

    if (updates.firstName || updates.lastName) {
      const { data: currentUser } = await supabase.from("user_profiles").select("full_name").eq("id", userId).single()

      const currentName = currentUser?.full_name || ""
      const [currentFirst, ...currentLastParts] = currentName.split(" ")
      const currentLast = currentLastParts.join(" ")

      const firstName = updates.firstName || currentFirst
      const lastName = updates.lastName || currentLast
      updateData.full_name = `${firstName} ${lastName}`
    }

    if (updates.phoneNumber !== undefined) updateData.phone = updates.phoneNumber
    if (updates.employeeId !== undefined) updateData.staff_number = updates.employeeId
    if (updates.rank !== undefined) updateData.rank = updates.rank
    if (updates.isActive !== undefined) updateData.is_active = updates.isActive

    if (updates.role) {
      const { data: roleData } = await supabase.from("roles").select("id").eq("name", updates.role).single()
      if (roleData) updateData.role_id = roleData.id
    }

    if (updates.location) {
      updateData.location_id = Number.parseInt(updates.location)
    }
    if (updates.department) {
      updateData.department_id = Number.parseInt(updates.department)
    }

    console.log("[v0] Updating with data:", updateData)

    const { error } = await supabase.from("user_profiles").update(updateData).eq("id", userId)

    if (error) {
      console.error("[v0] Update error:", error)
      return { success: false, error: error.message }
    }

    console.log("[v0] User profile updated successfully")
    revalidatePath("/dashboard/admin/users")
    return { success: true }
  } catch (error: any) {
    console.error("[v0] Update error:", error)
    return { success: false, error: error.message || "Failed to update user" }
  }
}

export async function deactivateUser(userId: string) {
  try {
    const supabase = getSupabaseAdminClient()

    const { error } = await supabase.from("user_profiles").update({ is_active: false }).eq("id", userId)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/dashboard/admin/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to deactivate user" }
  }
}
