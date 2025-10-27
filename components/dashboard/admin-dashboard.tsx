import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Shield, Database, Settings, Upload, Download, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function AdminDashboard() {
  const stats = [
    { label: "Total Users", value: "89", change: "+3 this month", icon: Users, color: "text-blue-600" },
    { label: "Active Roles", value: "12", change: "4 custom roles", icon: Shield, color: "text-purple-600" },
    { label: "Lookup Tables", value: "8", change: "All synced", icon: Database, color: "text-green-600" },
    { label: "Pending Approvals", value: "5", change: "User requests", icon: AlertCircle, color: "text-amber-600" },
  ]

  const quickActions = [
    {
      title: "User Management",
      description: "Create, activate, and manage user accounts",
      icon: Users,
      href: "/dashboard/admin/users",
      color: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      title: "Role Management",
      description: "Configure roles and permissions",
      icon: Shield,
      href: "/dashboard/admin/roles",
      color: "bg-purple-50 text-purple-600 border-purple-200",
    },
    {
      title: "Lookup Data",
      description: "Manage categories, locations, departments",
      icon: Database,
      href: "/dashboard/admin/lookup",
      color: "bg-green-50 text-green-600 border-green-200",
    },
    {
      title: "System Settings",
      description: "Configure SMTP, Twilio, and integrations",
      icon: Settings,
      href: "/dashboard/admin/settings",
      color: "bg-orange-50 text-orange-600 border-orange-200",
    },
    {
      title: "Import Data",
      description: "Bulk import users, requests, and data",
      icon: Upload,
      href: "/dashboard/admin/import",
      color: "bg-cyan-50 text-cyan-600 border-cyan-200",
    },
    {
      title: "Export Data",
      description: "Export system data and reports",
      icon: Download,
      href: "/dashboard/admin/export",
      color: "bg-pink-50 text-pink-600 border-pink-200",
    },
  ]

  const recentActivity = [
    { id: 1, action: "User Created", details: "John Doe - Marketing Staff", time: "2 hours ago", status: "success" },
    {
      id: 2,
      action: "Role Updated",
      details: "Regional Marketing - Permissions modified",
      time: "4 hours ago",
      status: "success",
    },
    { id: 3, action: "Data Import", details: "50 pest requests imported", time: "1 day ago", status: "success" },
    { id: 4, action: "User Approval", details: "3 users pending approval", time: "2 days ago", status: "pending" },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">System Administration</h1>
        <p className="text-muted-foreground mt-1">Manage users, roles, data, and system configuration</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                <Icon className={cn("h-5 w-5", stat.color)} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions Grid */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Administrative Functions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.title} href={action.href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div
                      className={cn("w-12 h-12 rounded-lg flex items-center justify-center mb-3 border", action.color)}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-lg">{action.title}</CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Administrative Activity</CardTitle>
          <CardDescription>Latest system changes and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                <div className="flex items-center gap-3">
                  {activity.status === "success" ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.details}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
          <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
            <Link href="/dashboard/admin/activity">View All Activity</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(" ")
}
