import type { Invoice } from "./mock-data"

export function generateInvoicePDF(invoice: Invoice) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice ${invoice.invoiceNumber}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body {
          font-family: Arial, sans-serif;
          font-size: 10pt;
          line-height: 1.3;
          color: #000;
          margin: 0;
          padding: 15px;
        }
        .header {
          text-align: center;
          margin-bottom: 25px;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 8px;
        }
        .company-name {
          font-size: 14pt;
          font-weight: bold;
          margin: 3px 0;
          letter-spacing: 0.5px;
        }
        .company-details {
          font-size: 8pt;
          margin: 2px 0;
          color: #333;
        }
        .invoice-title {
          font-size: 16pt;
          font-weight: bold;
          text-align: center;
          margin: 18px 0;
          text-decoration: underline;
        }
        .customer-info {
          font-size: 9pt;
          font-weight: bold;
          margin: 12px 0;
        }
        .invoice-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin: 15px 0;
          font-size: 9pt;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 2px 0;
        }
        .detail-label {
          font-weight: bold;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 15px 0;
          font-size: 9pt;
        }
        th {
          background-color: #f5f5f5;
          border: 1px solid #000;
          padding: 6px;
          text-align: left;
          font-weight: bold;
        }
        td {
          border: 1px solid #000;
          padding: 6px;
        }
        .text-right {
          text-align: right;
        }
        .totals {
          margin-top: 15px;
          float: right;
          width: 48%;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 4px 0;
          font-size: 9pt;
        }
        .total-row.grand-total {
          font-weight: bold;
          font-size: 11pt;
          border-top: 2px solid #000;
          padding-top: 8px;
          margin-top: 8px;
        }
        .signatures {
          margin-top: 50px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          font-size: 9pt;
        }
        .signature-line {
          border-top: 1px dotted #000;
          padding-top: 4px;
          margin-top: 35px;
        }
        .footer {
          margin-top: 35px;
          text-align: center;
          font-size: 8pt;
          font-style: italic;
        }
        .timestamp {
          text-align: right;
          font-size: 7pt;
          margin-top: 15px;
          color: #666;
        }
        .comments {
          font-size: 9pt;
          margin: 10px 0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <img src="/images/qcc-logo.png" alt="QCC Logo" class="logo" />
        <div class="company-name">QUALITY CONTROL COMPANY LIMITED</div>
        <div class="company-name">(COCOBOD)</div>
        <div class="company-details">P.O BOX M54</div>
        <div class="company-details">ACCRA</div>
        <div class="company-details">www.qccgh.com/info@qccgh.com/GA-105-8378/+233-571-461-114</div>
      </div>

      <div class="invoice-title">INVOICE</div>

      <div class="customer-info">CUSTOMER : ${invoice.clientName}</div>

      <div class="invoice-details">
        <div>
          <div class="detail-row">
            <span class="detail-label">Invoice Number</span>
            <span>${invoice.invoiceNumber}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Invoice Date</span>
            <span>${invoice.date}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Customer Number</span>
            <span></span>
          </div>
        </div>
        <div>
          <div class="detail-row">
            <span class="detail-label">Terms of Payment</span>
            <span>Cheque</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Sales Person</span>
            <span>${invoice.createdBy}</span>
          </div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 12%;">JCR No.</th>
            <th style="width: 38%;">Description/Comments</th>
            <th class="text-right" style="width: 15%;">Application Rate</th>
            <th class="text-right" style="width: 15%;">Rate Per Unit</th>
            <th class="text-right" style="width: 20%;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${invoice.lineItems
            .map(
              (item) => `
            <tr>
              <td>${invoice.jcrNumber}</td>
              <td>${item.description}</td>
              <td class="text-right">${item.quantity}</td>
              <td class="text-right">${item.unitPrice.toFixed(2)}</td>
              <td class="text-right">${item.total.toFixed(2)}</td>
            </tr>
          `,
            )
            .join("")}
          ${Array(Math.max(0, 7 - invoice.lineItems.length))
            .fill(0)
            .map(
              () => `
            <tr>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <div class="comments">Comments: 14 days credit</div>

      <div class="totals">
        <div class="total-row">
          <span>TOTAL</span>
          <span>${invoice.subtotal.toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>DISCOUNT (${invoice.discount}%)</span>
          <span>${((invoice.subtotal * invoice.discount) / 100).toFixed(2)}</span>
        </div>
        <div class="total-row" style="border-bottom: 1px solid #ccc; padding-bottom: 6px; margin-bottom: 6px;">
          <span></span>
          <span>${(invoice.subtotal - (invoice.subtotal * invoice.discount) / 100).toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>(A) TAX EXCLUSIVE TOTAL</span>
          <span>${((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * 0.025).toFixed(5)}</span>
        </div>
        <div class="total-row">
          <span>(B) NHIL (2.5%)</span>
          <span>${((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * 0.025).toFixed(5)}</span>
        </div>
        <div class="total-row">
          <span>(C) GETFL (2.5%)</span>
          <span>${((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * 0.025).toFixed(5)}</span>
        </div>
        <div class="total-row">
          <span>(D) COVID-19 (1%)</span>
          <span>${((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * 0.01).toFixed(3)}</span>
        </div>
        <div class="total-row">
          <span>(A+B+C+D)</span>
          <span>${((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * 0.085).toFixed(5)}</span>
        </div>
        <div class="total-row">
          <span>VAT (15%)</span>
          <span>${((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * 0.15).toFixed(5)}</span>
        </div>
        <div class="total-row grand-total">
          <span>TOTAL TAX INCLUSIVE</span>
          <span>${invoice.totalAmount.toFixed(2)}</span>
        </div>
      </div>

      <div style="clear: both;"></div>

      <div class="signatures">
        <div>
          <div>CHECKED BY: ........................</div>
        </div>
        <div>
          <div>APPROVED BY: ........................</div>
        </div>
      </div>

      <div class="footer">
        Please, in all payments, quote the Invoice Number above as your reference.
      </div>

      <div class="timestamp">
        ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} / ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
      </div>
    </body>
    </html>
  `

  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }
}
