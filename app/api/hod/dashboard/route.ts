import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile to verify HOD role
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("*, roles(*)")
      .eq("id", user.id)
      .single()

    if (!profile || profile.roles?.name !== "hod") {
      return NextResponse.json({ error: "Forbidden - HOD access required" }, { status: 403 })
    }

    // Fetch dashboard statistics
    // For now, returning mock data - replace with actual queries
    const stats = {
      totalStaff: 12,
      pendingApprovals: 5,
      approvedThisMonth: 23,
      departmentRequests: 15,
      staffRequests: 8,
      meetingsScheduled: 4,
      performanceScore: 92,
    }

    return NextResponse.json(stats)
  } catch (error: any) {
    console.error("[v0] Error fetching HOD dashboard:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}
