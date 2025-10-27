"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { getCurrentUser } from "@/lib/mock-auth"
import { useRouter } from "next/navigation"

export default function Layout({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/")
    } else {
      setUserRole(user.role)
    }
  }, [router])

  if (!userRole) {
    return null
  }

  return <DashboardLayout userRole={userRole}>{children}</DashboardLayout>
}
