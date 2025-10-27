import { NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient()
    const cookieStore = await cookies()
    const userCookie = cookieStore.get("user")

    if (!userCookie) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const user = JSON.parse(userCookie.value)

    const { data: requests } = await supabase.from("pest_requests").select("id, status").eq("created_by", user.id)

    const myRequests = requests?.length || 0
    const pendingRequests = requests?.filter((r) => r.status === "pending" || r.status === "submitted").length || 0
    const approvedRequests = requests?.filter((r) => r.status === "approved").length || 0

    return NextResponse.json({
      myRequests,
      pendingRequests,
      approvedRequests,
    })
  } catch (error) {
    console.error("Error fetching staff stats:", error)
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  }
}
