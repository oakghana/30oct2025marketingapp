import { Card, CardContent } from "@/components/ui/card"
import { FileText } from "lucide-react"
import { mockEstimates, mockInvoices, mockPayments } from "@/lib/mock-data"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Receipt } from "lucide-react"

interface UserProfile {
  id: string
  role_name: string
  location_name?: string | null
  [key: string]: any
}

interface AccountsDashboardProps {
  user: UserProfile
}

export function AccountsDashboard({ user }: AccountsDashboardProps) {
  const userLocation = user?.location_name || "Head Office"
  const isHeadOffice = userLocation === "Head Office" || user?.role_name === "admin" || user?.role_name === "accounts"

  const filteredInvoices = isHeadOffice
    ? mockInvoices
    : mockInvoices.filter((inv) => {
        const estimate = mockEstimates.find((est) => est.id === inv.requestId)
        return estimate?.location === userLocation
      })

  const filteredPayments = isHeadOffice
    ? mockPayments
    : mockPayments.filter((pay) => {
        const invoice = mockInvoices.find((inv) => inv.invoiceNumber === pay.invoiceNumber)
        const estimate = mockEstimates.find((est) => est.id === invoice?.requestId)
        return estimate?.location === userLocation
      })

  const totalServices = mockEstimates.length
  const totalInvoices = filteredInvoices.length

  const salesData = [
    { month: "Jan", amount: 45000 },
    { month: "Feb", amount: 52000 },
    { month: "Mar", amount: 48000 },
    { month: "Apr", amount: 61000 },
    { month: "May", amount: 55000 },
    { month: "Jun", amount: 67000 },
  ]

  const trendData = [
    { month: "Jan", value: 42 },
    { month: "Feb", value: 38 },
    { month: "Mar", value: 45 },
    { month: "Apr", value: 35 },
    { month: "May", value: 48 },
    { month: "Jun", value: 52 },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Accounts Dashboard</h1>
        <p className="text-muted-foreground mt-1">Financial management and invoicing</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-800">{totalServices.toLocaleString()}</div>
                <p className="text-sm text-gray-600 mt-2">NUMBER PEST SERVICES RECORDED</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-yellow-200 flex items-center justify-center">
                <FileText className="h-6 w-6 text-yellow-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-cyan-50 border-cyan-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-bold text-gray-800">{totalInvoices.toLocaleString()}</div>
                <p className="text-sm text-gray-600 mt-2">TOTAL NUMBER OF INVOICE/PAYMENT MADE ON SERVICES</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-cyan-200 flex items-center justify-center">
                <Receipt className="h-6 w-6 text-cyan-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="bg-gray-200 py-4 text-center">
            <h2 className="text-xl font-semibold text-gray-700">MARKETING SALES TRACKING SYSTEM</h2>
          </div>

          <div className="bg-gradient-to-r from-teal-600 to-cyan-500 h-16" />

          <div className="p-8 bg-white">
            <div className="grid grid-cols-2 gap-8">
              {/* Bar Chart */}
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip />
                    <Bar dataKey="amount" fill="#0d9488" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Line Chart */}
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#0d9488"
                      strokeWidth={3}
                      dot={{ fill: "#0d9488", r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-gray-100 py-3 text-center border-t">
            <p className="text-sm text-gray-600">POWERED BY THE ISD</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
