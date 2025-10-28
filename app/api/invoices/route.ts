import { NextResponse } from "next/server"
import { createClient, getSupabaseAdminClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    // Get current user for location filtering
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile with role and location
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id, role_id, roles!inner(name), locations!inner(type)")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ success: false, error: "User profile not found" }, { status: 404 })
    }

    const roleName = (userProfile.roles as any)?.name || ""
    const locationType = (userProfile.locations as any)?.type || ""
    const isHeadOffice =
      locationType === "head_office" || ["accounts", "admin", "director", "hod"].includes(roleName)
    const isRegionalAccount = roleName === "regional-account"
    const userLocationId = userProfile.location_id

    let query = supabase
      .from("invoices")
      .select(`
        *,
        client:clients(name, email, phone)
      `)
      .order("created_at", { ascending: false})

    // Regional accounts can only see invoices from their location
    if (isRegionalAccount && !isHeadOffice && userLocationId) {
      query = query.eq("location_id", userLocationId)
    }

    const { data: invoices, error } = await query

    if (error) {
      console.error("[v0] Error fetching invoices:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // Fetch all locations to enrich invoice data
    const { data: locations } = await supabase.from("locations").select("id, name, region, type")
    
    // Fetch all user profiles to enrich invoice data
    const { data: users } = await supabase.from("user_profiles").select("id, full_name, email")
    
    // Create maps for quick lookup
    const locationMap = new Map(locations?.map(loc => [loc.id, loc]) || [])
    const userMap = new Map(users?.map(user => [user.id, user]) || [])
    
    // Enrich invoices with location and user data
    const enrichedInvoices = invoices?.map(invoice => ({
      ...invoice,
      location: invoice.location_id ? locationMap.get(invoice.location_id) : null,
      prepared_by_user: invoice.prepared_by ? userMap.get(invoice.prepared_by) : null
    }))

    return NextResponse.json({ success: true, invoices: enrichedInvoices || [] })
  } catch (error: any) {
    console.error("[v0] Error in invoices API:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch invoices" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const sessionSupabase = await createClient()
    const supabase = getSupabaseAdminClient()

    // Get current user
    const {
      data: { user: authUser },
    } = await sessionSupabase.auth.getUser()

    if (!authUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile to set location
    const { data: userProfile } = await supabase
      .from("user_profiles")
      .select("id, location_id")
      .eq("id", authUser.id)
      .single()

    if (!userProfile) {
      return NextResponse.json({ success: false, error: "User profile not found" }, { status: 404 })
    }

    // If creating from estimate, fetch estimate details
    let estimateData: any = null
    if (body.estimate_id) {
      const { data: estimate, error: estimateError } = await supabase
        .from("pest_control_estimates")
        .select(
          `
          id,
          estimate_number,
          total_cost,
          request_id,
          client_id,
          invoice_generated,
          pest_requests!pest_control_estimates_request_id_fkey (
            location_id
          )
        `,
        )
        .eq("id", body.estimate_id)
        .single()

      if (estimateError || !estimate) {
        return NextResponse.json(
          { success: false, error: "Estimate not found or invalid" },
          { status: 404 },
        )
      }

      // Check if estimate already has invoice
      if (estimate.invoice_generated) {
        return NextResponse.json(
          { success: false, error: "Invoice already exists for this estimate" },
          { status: 400 },
        )
      }

      estimateData = estimate
    }

    // Generate invoice number if not provided
    const invoiceNumber =
      body.invoice_number || `INV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`

    // Calculate due date if not provided (default 30 days from invoice date)
    const invoiceDate = body.invoice_date || new Date().toISOString().split("T")[0]
    const paymentTerms = body.payment_terms || 30 // Default 30 days
    const dueDate =
      body.due_date ||
      new Date(new Date(invoiceDate).getTime() + paymentTerms * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0]

    // Get location_id from estimate if available
    const estimateLocationId =
      estimateData?.pest_requests && Array.isArray(estimateData.pest_requests)
        ? estimateData.pest_requests[0]?.location_id
        : null

    const invoiceData = {
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate,
      due_date: dueDate,
      client_id: body.client_id || estimateData?.client_id,
      total_amount: body.total_amount || estimateData?.total_cost,
      status: body.status || "pending",
      payment_terms: paymentTerms,
      notes: body.notes || "",
      prepared_by: authUser.id,
      location_id: body.location_id || estimateLocationId || userProfile.location_id,
      estimate_id: body.estimate_id || null,
    }

    const { data, error } = await supabase.from("invoices").insert(invoiceData).select().single()

    if (error) {
      console.error("Error creating invoice:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // If estimate_id is provided, mark estimate as invoice_generated
    if (body.estimate_id) {
      await supabase
        .from("pest_control_estimates")
        .update({ invoice_generated: true })
        .eq("id", body.estimate_id)
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("Error in invoice creation:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to create invoice" }, { status: 500 })
  }
}
