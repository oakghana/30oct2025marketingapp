import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile with role
    const { data: profile } = await supabase
      .from("user_profiles")
      .select(`
        *,
        roles:role_id (name)
      `)
      .eq("id", authUser.id)
      .single()

    if (profile?.roles?.name !== "hod") {
      return NextResponse.json({ error: "Forbidden - HOD access required" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""

    // TODO: Replace with real database queries
    // For now, returning mock data
    const mockStaff = [
      {
        id: "1",
        full_name: "John Doe",
        email: "john.doe@example.com",
        staff_number: "STF001",
        role_name: "marketing-staff",
        role_display_name: "Marketing Staff",
        department_name: "Marketing",
        location_name: "Accra",
        rank: "Officer",
        phone: "+233 24 123 4567",
        user_type: "staff",
        is_active: true,
        requests_count: 8,
        approved_requests: 7,
        pending_requests: 1,
        performance_score: 95,
        last_request_date: "2025-01-15",
      },
      {
        id: "2",
        full_name: "Jane Smith",
        email: "jane.smith@example.com",
        staff_number: "STF002",
        role_name: "marketing-staff",
        role_display_name: "Marketing Staff",
        department_name: "Marketing",
        location_name: "Kumasi",
        rank: "Senior Officer",
        phone: "+233 24 234 5678",
        user_type: "staff",
        is_active: true,
        requests_count: 12,
        approved_requests: 11,
        pending_requests: 1,
        performance_score: 92,
        last_request_date: "2025-01-14",
      },
      {
        id: "3",
        full_name: "Michael Brown",
        email: "michael.brown@example.com",
        staff_number: "STF003",
        role_name: "marketing-staff",
        role_display_name: "Marketing Staff",
        department_name: "Marketing",
        location_name: "Takoradi",
        rank: "Officer",
        phone: "+233 24 345 6789",
        user_type: "staff",
        is_active: true,
        requests_count: 5,
        approved_requests: 4,
        pending_requests: 1,
        performance_score: 88,
        last_request_date: "2025-01-13",
      },
      {
        id: "4",
        full_name: "Sarah Wilson",
        email: "sarah.wilson@example.com",
        staff_number: "STF004",
        role_name: "marketing-staff",
        role_display_name: "Marketing Staff",
        department_name: "Marketing",
        location_name: "Tamale",
        rank: "Senior Officer",
        phone: "+233 24 456 7890",
        user_type: "staff",
        is_active: true,
        requests_count: 15,
        approved_requests: 14,
        pending_requests: 1,
        performance_score: 96,
        last_request_date: "2025-01-16",
      },
    ]

    // Filter by search term
    const filteredStaff = search
      ? mockStaff.filter(
          (staff) =>
            staff.full_name.toLowerCase().includes(search.toLowerCase()) ||
            staff.staff_number.toLowerCase().includes(search.toLowerCase()) ||
            staff.email.toLowerCase().includes(search.toLowerCase()),
        )
      : mockStaff

    return NextResponse.json({
      staff: filteredStaff,
      total: filteredStaff.length,
    })
  } catch (error) {
    console.error("Error fetching HOD staff:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
