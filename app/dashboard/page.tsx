"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"
import { DirectorDashboard } from "@/components/dashboard/director-dashboard"
import { HODDashboard } from "@/components/dashboard/hod-dashboard"
import { MarketingDashboard } from "@/components/dashboard/marketing-dashboard"
import { AccountsDashboard } from "@/components/dashboard/accounts-dashboard"
import { StaffDashboard } from "@/components/dashboard/staff-dashboard"
import { ClientDashboard } from "@/components/dashboard/client-dashboard"

export default function DashboardPage() {
  const [userRole, setUserRole] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("mockUserRole")
    if (!role) {
      router.push("/")
    } else {
      setUserRole(role)
    }
  }, [router])

  if (!userRole) {
    return null
  }

  const renderDashboard = () => {
    switch (userRole) {
      case "admin":
        return <AdminDashboard />
      case "director":
        return <DirectorDashboard />
      case "hod":
        return <HODDashboard />
      case "marketing":
        return <MarketingDashboard />
      case "accounts":
        return <AccountsDashboard />
      case "staff":
        return <StaffDashboard />
      case "client":
        return <ClientDashboard />
      default:
        return <StaffDashboard />
    }
  }

  return renderDashboard()
}
