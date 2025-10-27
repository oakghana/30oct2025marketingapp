"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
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
    const supabase = await getSupabaseServerClient()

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

    // Step 2: Get location ID
    let locationId = null
    if (userData.location) {
      const { data: locationData } = await supabase
        .from("locations")
        .select("id")
        .eq("name", userData.location)
        .single()
      locationId = locationData?.id
    }

    // Step 3: Get department ID
    let departmentId = null
    if (userData.department) {
      const { data: deptData } = await supabase
        .from("departments")
        .select("id")
        .eq("name", userData.department)
        .single()
      departmentId = deptData?.id
    }

    // Step 4: Get rank ID
    let rankId = null
    if (userData.rank) {
      const { data: rankData } = await supabase.from("ranks").select("id").eq("name", userData.rank).single()
      rankId = rankData?.id
    }

    // Step 5: Create user profile linked to auth user
    const { data: profileData, error: profileError } = await supabase
      .from("user_profiles")
      .insert({
        auth_id: authData.user.id,
        email: userData.email,
        first_name: userData.firstName,
        last_name: userData.lastName,
        phone_number: userData.phoneNumber || null,
        employee_id: userData.employeeId || null,
        user_type: userData.userType,
        workflow_role: userData.workflowRole || null,
        location_id: locationId,
        department_id: departmentId,
        rank_id: rankId,
        hod_id: userData.hodId || null,
        can_approve_requests: userData.permissions.canApproveRequests,
        can_process_requests: userData.permissions.canProcessRequests,
        can_invoice: userData.permissions.canInvoice,
        can_administer: userData.permissions.canAdmin,
        is_active: true,
      })
      .select()
      .single()

    if (profileError) {
      console.error("[v0] Profile creation error:", profileError)
      // Rollback: Delete auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      return { success: false, error: profileError.message }
    }

    console.log("[v0] User profile created:", profileData.id)

    // Revalidate the users page
    revalidatePath("/dashboard/admin/users")

    return {
      success: true,
      data: {
        authId: authData.user.id,
        profileId: profileData.id,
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
    location?: string
    department?: string
    rank?: string
    permissions?: {
      canApproveRequests?: boolean
      canProcessRequests?: boolean
      canInvoice?: boolean
      canAdmin?: boolean
    }
  },
) {
  try {
    const supabase = await getSupabaseServerClient()

    const updateData: any = {}

    if (updates.firstName) updateData.first_name = updates.firstName
    if (updates.lastName) updateData.last_name = updates.lastName
    if (updates.phoneNumber) updateData.phone_number = updates.phoneNumber

    if (updates.permissions) {
      if (updates.permissions.canApproveRequests !== undefined)
        updateData.can_approve_requests = updates.permissions.canApproveRequests
      if (updates.permissions.canProcessRequests !== undefined)
        updateData.can_process_requests = updates.permissions.canProcessRequests
      if (updates.permissions.canInvoice !== undefined) updateData.can_invoice = updates.permissions.canInvoice
      if (updates.permissions.canAdmin !== undefined) updateData.can_administer = updates.permissions.canAdmin
    }

    const { error } = await supabase.from("user_profiles").update(updateData).eq("id", userId)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/dashboard/admin/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update user" }
  }
}

export async function deactivateUser(userId: string) {
  try {
    const supabase = await getSupabaseServerClient()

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
