import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function GET() {
  try {
    const { data, error } = await supabase.from("chemicals").select("*").order("name")

    if (error) throw error

    return NextResponse.json({ chemicals: data || [] })
  } catch (error) {
    console.error("[v0] Error fetching chemicals:", error)
    return NextResponse.json({ error: "Failed to fetch chemicals" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { data, error } = await supabase
      .from("chemicals")
      .insert({
        name: body.name,
        description: body.description || null,
        category: body.category || null,
        unit: body.unit || null,
        rate: body.rate || 0,
        status: body.status || "Active",
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ chemical: data })
  } catch (error) {
    console.error("[v0] Error creating chemical:", error)
    return NextResponse.json({ error: "Failed to create chemical" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body

    const { data, error } = await supabase.from("chemicals").update(updates).eq("id", id).select().single()

    if (error) throw error

    return NextResponse.json({ chemical: data })
  } catch (error) {
    console.error("[v0] Error updating chemical:", error)
    return NextResponse.json({ error: "Failed to update chemical" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    const { error } = await supabase.from("chemicals").delete().eq("id", id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting chemical:", error)
    return NextResponse.json({ error: "Failed to delete chemical" }, { status: 500 })
  }
}
