"use client"

import { useAuth } from "@/lib/auth-context"
import { AdminDashboard } from "@/components/dashboards/admin-dashboard"
import { DirectorDashboard } from "@/components/dashboards/director-dashboard"
import { HODDashboard } from "@/components/dashboards/hod-dashboard"
import { MarketingDashboard } from "@/components/dashboards/marketing-dashboard"
import { AccountsDashboard } from "@/components/dashboards/accounts-dashboard"
import { StaffDashboard } from "@/components/dashboards/staff-dashboard"
import { ClientDashboard } from "@/components/dashboards/client-dashboard"

export default function DashboardPage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const renderDashboard = () => {
    switch (user.role_name) {
      case "admin":
        return <AdminDashboard />
      case "director":
        return <DirectorDashboard />
      case "hod":
        return <HODDashboard user={user} />
      case "marketing-head":
      case "marketing-head-office":
      case "marketing-staff":
      case "regional-marketing":
        return <MarketingDashboard user={user} />
      case "accounts":
      case "regional-accounts":
        return <AccountsDashboard user={user} />
      case "staff":
        return <StaffDashboard user={user} />
      case "non-staff":
        return <ClientDashboard />
      default:
        return <StaffDashboard user={user} />
    }
  }

  return renderDashboard()
}
