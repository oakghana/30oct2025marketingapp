import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockInvoices } from "@/lib/mock-data"
import { CreditCard, AlertCircle, DollarSign, TrendingUp } from "lucide-react"
import type { MockUser } from "@/lib/mock-auth"

export function AccountsDashboard({ user }: { user: MockUser }) {
  const pendingInvoices = mockInvoices.filter((i) => i.paymentStatus === "pending").length
  const overdueInvoices = mockInvoices.filter((i) => i.paymentStatus === "overdue").length
  const totalRevenue = mockInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0)
  const paymentsToday = 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Accounts Dashboard</h1>
        <p className="text-muted-foreground">Manage invoices, payments, and financial operations.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingInvoices}</div>
            <p className="text-xs text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueInvoices}</div>
            <p className="text-xs text-muted-foreground">Requires follow-up</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">GH₵ {totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payments Today</CardTitle>
            <TrendingUp className="h-4 w-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paymentsToday}</div>
            <p className="text-xs text-muted-foreground">Received today</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockInvoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">{invoice.clientName}</p>
                  <p className="text-sm text-muted-foreground">{invoice.invoiceNumber}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">GH₵ {invoice.totalAmount.toLocaleString()}</p>
                  <span
                    className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                      invoice.paymentStatus === "paid"
                        ? "bg-success/10 text-success"
                        : invoice.paymentStatus === "overdue"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-warning/10 text-warning"
                    }`}
                  >
                    {invoice.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
