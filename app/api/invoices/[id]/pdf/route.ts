import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdminClient } from "@/lib/supabase/server"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = getSupabaseAdminClient()

    // Fetch invoice with all related data
    const { data: invoice, error } = await supabase
      .from("invoices")
      .select(
        `
        *,
        client:clients(name, email, phone, address),
        estimate:pest_control_estimates(estimate_number, jcr_number),
        location:locations(name, region),
        prepared_by_user:user_profiles!invoices_prepared_by_fkey(full_name)
      `,
      )
      .eq("id", id)
      .single()

    if (error || !invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    // Fetch invoice line items
    const { data: lineItems } = await supabase
      .from("invoice_line_items")
      .select("*")
      .eq("invoice_id", id)
      .order("id")

    // Create PDF
    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([595.28, 841.89]) // A4 size
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    const { width, height } = page.getSize()
    let y = height - 80

    // Header
    page.drawText("QUALITY CONTROL COMPANY LIMITED", {
      x: width / 2 - 150,
      y,
      size: 14,
      font: fontBold,
      color: rgb(0, 0, 0),
    })
    y -= 20
    page.drawText("(COCOBOD)", {
      x: width / 2 - 40,
      y,
      size: 14,
      font: fontBold,
      color: rgb(0, 0, 0),
    })
    y -= 20
    page.drawText("P.O BOX M54", {
      x: width / 2 - 40,
      y,
      size: 10,
      font,
      color: rgb(0, 0, 0),
    })
    y -= 15
    page.drawText("ACCRA", {
      x: width / 2 - 20,
      y,
      size: 10,
      font,
      color: rgb(0, 0, 0),
    })
    y -= 15
    page.drawText("www.qccgh.com/info@qccgh.com/GA-105-8378/+233-571-461-114", {
      x: width / 2 - 180,
      y,
      size: 9,
      font,
      color: rgb(0, 0, 0),
    })

    y -= 40
    page.drawText("INVOICE", {
      x: width / 2 - 35,
      y,
      size: 18,
      font: fontBold,
      color: rgb(0, 0, 0),
    })
    page.drawLine({
      start: { x: width / 2 - 35, y: y - 3 },
      end: { x: width / 2 + 55, y: y - 3 },
      thickness: 1,
      color: rgb(0, 0, 0),
    })

    y -= 40
    const clientName = invoice.client?.name || "Unknown Client"
    page.drawText(`CUSTOMER : ${clientName}`, {
      x: 50,
      y,
      size: 11,
      font: fontBold,
      color: rgb(0, 0, 0),
    })

    // Invoice details
    y -= 30
    const details = [
      [`Invoice Number`, invoice.invoice_number],
      [`Invoice Date`, new Date(invoice.invoice_date || invoice.created_at).toLocaleDateString()],
      [`Customer Number`, invoice.customer_number || ""],
      [`Terms of Payment`, invoice.terms_of_payment || "CASH"],
      [`Sales Person`, invoice.prepared_by_user?.full_name || "Marketing Aware"],
    ]

    for (const [label, value] of details) {
      page.drawText(label, {
        x: 50,
        y,
        size: 9,
        font: fontBold,
        color: rgb(0, 0, 0),
      })
      page.drawText(value.toString(), {
        x: 200,
        y,
        size: 9,
        font,
        color: rgb(0, 0, 0),
      })
      y -= 15
    }

    // Table header
    y -= 20
    const tableHeaders = ["JCR No.", "Description/Comments", "Application Rate", "Rate Per Unit", "Amount"]
    const columnX = [50, 120, 320, 400, 480]

    // Draw table header
    page.drawRectangle({
      x: 45,
      y: y - 15,
      width: width - 90,
      height: 20,
      borderColor: rgb(0, 0, 0),
      borderWidth: 1,
    })

    tableHeaders.forEach((header, i) => {
      page.drawText(header, {
        x: columnX[i],
        y,
        size: 9,
        font: fontBold,
        color: rgb(0, 0, 0),
      })
    })

    y -= 20

    // Table rows
    if (lineItems && lineItems.length > 0) {
      for (const item of lineItems) {
        page.drawLine({
          start: { x: 45, y },
          end: { x: width - 45, y },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        })

        page.drawText((invoice.estimate?.jcr_number || "").substring(0, 10), {
          x: columnX[0],
          y: y - 15,
          size: 8,
          font,
          color: rgb(0, 0, 0),
        })
        page.drawText((item.description || "").substring(0, 30), {
          x: columnX[1],
          y: y - 15,
          size: 8,
          font,
          color: rgb(0, 0, 0),
        })
        page.drawText((item.quantity || 0).toString(), {
          x: columnX[2],
          y: y - 15,
          size: 8,
          font,
          color: rgb(0, 0, 0),
        })
        page.drawText((item.rate_per_unit || 0).toFixed(2), {
          x: columnX[3],
          y: y - 15,
          size: 8,
          font,
          color: rgb(0, 0, 0),
        })
        page.drawText((item.amount || 0).toFixed(2), {
          x: columnX[4],
          y: y - 15,
          size: 8,
          font,
          color: rgb(0, 0, 0),
        })

        y -= 25
      }
    }

    page.drawLine({
      start: { x: 45, y },
      end: { x: width - 45, y },
      thickness: 1,
      color: rgb(0, 0, 0),
    })

    // Comments
    y -= 20
    if (invoice.comments) {
      page.drawText(`Comments: ${invoice.comments}`, {
        x: 50,
        y,
        size: 9,
        font,
        color: rgb(0, 0, 0),
      })
      y -= 20
    }

    // Calculations
    y -= 10
    const subtotal = invoice.subtotal || invoice.total_amount || 0
    const discountPercent = invoice.discount_percentage || 0
    const discountAmount = (subtotal * discountPercent) / 100
    const afterDiscount = subtotal - discountAmount

    const nhil = afterDiscount * 0.025
    const getfund = afterDiscount * 0.025
    const covid = afterDiscount * 0.01
    const taxExclusiveTotal = afterDiscount
    const sumABCD = taxExclusiveTotal + nhil + getfund + covid
    const vat = sumABCD * 0.15
    const totalInclusive = sumABCD + vat

    const totals = [
      [`TOTAL`, subtotal.toFixed(2)],
      [`DISCOUNT (${discountPercent}%)`, discountAmount.toFixed(2)],
      [``, afterDiscount.toFixed(2)],
      [`(A) TAX EXCLUSIVE TOTAL`, taxExclusiveTotal.toFixed(2)],
      [`(B) NHIL (2.5%)`, nhil.toFixed(5)],
      [`(C) GETFUND (2.5%)`, getfund.toFixed(5)],
      [`(D) COVID-19 (1%)`, covid.toFixed(3)],
      [`(A+B+C+D)`, sumABCD.toFixed(5)],
      [`VAT (15%)`, vat.toFixed(5)],
      [`TOTAL TAX INCLUSIVE`, totalInclusive.toFixed(2)],
    ]

    for (const [label, value] of totals) {
      page.drawText(label, {
        x: 350,
        y,
        size: 9,
        font: label === "TOTAL TAX INCLUSIVE" ? fontBold : font,
        color: rgb(0, 0, 0),
      })
      page.drawText(value, {
        x: 500,
        y,
        size: 9,
        font: label === "TOTAL TAX INCLUSIVE" ? fontBold : font,
        color: rgb(0, 0, 0),
      })
      y -= 15
    }

    // Signatures
    y -= 40
    page.drawText("CHECKED BY: ........................", {
      x: 50,
      y,
      size: 9,
      font,
      color: rgb(0, 0, 0),
    })
    page.drawText("APPROVED BY: ........................", {
      x: 350,
      y,
      size: 9,
      font,
      color: rgb(0, 0, 0),
    })

    // Footer
    y = 50
    page.drawText("Please, in all payments, quote the Invoice Number above as your reference.", {
      x: width / 2 - 200,
      y,
      size: 8,
      font,
      color: rgb(0.3, 0.3, 0.3),
    })

    // Generate PDF
    const pdfBytes = await pdfDoc.save()

    return new NextResponse(pdfBytes.buffer as ArrayBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
      },
    })
  } catch (error) {
    console.error("[v0] Error generating PDF:", error)
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 })
  }
}
