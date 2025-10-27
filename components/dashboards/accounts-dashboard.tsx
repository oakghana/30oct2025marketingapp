"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, TrendingUp, AlertCircle, CheckCircle, Clock, Users, Activity } from "lucide-react"
import {
  Line,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  BarChart,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface DashboardStats {
  totalInvoices: number
  totalInvoiceAmount: number
  totalPayments: number
  totalPaidAmount: number
  outstandingAmount: number
  collectionRate: number
  pendingInvoices: number
  paidInvoices: number
  overdueInvoices: number
  revenueData: Array<{
    month: string
    invoiced: number
    collected: number
    outstanding: number
  }>
  invoiceAging: Array<{
    period: string
    amount: number
  }>
  paymentStatusData: Array<{
    status: string
    count: number
  }>
  topClients: Array<{
    name: string
    revenue: number
  }>
  recentInvoices: number
  recentPayments: number
}

const COLORS = {
  primary: "#0ea5e9", // Sky blue
  success: "#10b981", // Emerald green
  warning: "#f59e0b", // Amber
  danger: "#ef4444", // Red
  info: "#6366f1", // Indigo
  muted: "#64748b", // Slate
}

const PIE_COLORS = [COLORS.success, COLORS.warning, COLORS.danger]

export function AccountsDashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch("/api/accounts/dashboard")
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading financial dashboard...</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Invoiced</CardTitle>
            <FileText className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">GH₵ {stats.totalInvoiceAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.totalInvoices} invoices raised</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Collected</CardTitle>
            <CheckCircle className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">GH₵ {stats.totalPaidAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.totalPayments} payments received</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding</CardTitle>
            <Clock className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">GH₵ {stats.outstandingAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.pendingInvoices} pending invoices</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Collection Rate</CardTitle>
            <TrendingUp className="h-5 w-5 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-indigo-600">{stats.collectionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Payment efficiency</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
          <CardTitle className="flex items-center gap-2 text-slate-700">
            <Activity className="h-5 w-5" />
            Revenue Trends (Last 12 Months)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <ChartContainer
            config={{
              invoiced: {
                label: "Invoiced",
                color: COLORS.primary,
              },
              collected: {
                label: "Collected",
                color: COLORS.success,
              },
              outstanding: {
                label: "Outstanding",
                color: COLORS.warning,
              },
            }}
            className="h-[350px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={stats.revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: "12px" }} />
                <YAxis stroke="#64748b" style={{ fontSize: "12px" }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="invoiced" fill="var(--color-invoiced)" name="Invoiced (GH₵)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" fill="var(--color-collected)" name="Collected (GH₵)" radius={[4, 4, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="outstanding"
                  stroke="var(--color-outstanding)"
                  strokeWidth={2}
                  name="Outstanding (GH₵)"
                  dot={{ fill: "var(--color-outstanding)", r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
            <CardTitle className="flex items-center gap-2 text-slate-700">
              <AlertCircle className="h-5 w-5" />
              Invoice Aging Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <ChartContainer
              config={{
                amount: {
                  label: "Amount (GH₵)",
                  color: COLORS.info,
                },
              }}
              className="h-[280px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.invoiceAging} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="category" dataKey="period" stroke="#64748b" style={{ fontSize: "11px" }} />
                  <YAxis type="number" stroke="#64748b" style={{ fontSize: "11px" }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="amount" fill="var(--color-amount)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
            <CardTitle className="flex items-center gap-2 text-slate-700">
              <FileText className="h-5 w-5" />
              Invoice Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[280px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.paymentStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, count, percent }) => `${status}: ${count} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {stats.paymentStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
            <CardTitle className="flex items-center gap-2 text-slate-700">
              <Users className="h-5 w-5" />
              Top 10 Clients by Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <ChartContainer
              config={{
                revenue: {
                  label: "Revenue (GH₵)",
                  color: COLORS.primary,
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.topClients} layout="vertical" margin={{ left: 120, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" stroke="#64748b" style={{ fontSize: "11px" }} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" width={110} style={{ fontSize: "10px" }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-slate-100">
            <CardTitle className="flex items-center gap-2 text-slate-700">
              <Activity className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div>
                  <p className="text-sm font-medium text-slate-700">Invoices (7 days)</p>
                  <p className="text-xs text-muted-foreground mt-1">Recently raised</p>
                </div>
                <div className="text-3xl font-bold text-blue-600">{stats.recentInvoices}</div>
              </div>

              <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                <div>
                  <p className="text-sm font-medium text-slate-700">Payments (7 days)</p>
                  <p className="text-xs text-muted-foreground mt-1">Recently received</p>
                </div>
                <div className="text-3xl font-bold text-emerald-600">{stats.recentPayments}</div>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                <div>
                  <p className="text-sm font-medium text-slate-700">Overdue Invoices</p>
                  <p className="text-xs text-muted-foreground mt-1">Requires attention</p>
                </div>
                <div className="text-3xl font-bold text-red-600">{stats.overdueInvoices}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
