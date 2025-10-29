"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { PestControlFormV2 } from "@/components/requests/pest-control-form-v2"

export default function NewPestRequestPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  console.log("[v0] NewPestRequestPage rendering, user:", user?.email, "loading:", loading)

  useEffect(() => {
    if (!loading && !user) {
      console.log("[v0] No user found, redirecting to login")
      router.push("/")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-2" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/pest-requests">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Pest Control Request</h1>
          <p className="text-muted-foreground mt-1">Submit a new pest control service request</p>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Pest Control Request Details</CardTitle>
          <CardDescription>Fill in the details for your pest control service request</CardDescription>
        </CardHeader>
        <CardContent>
          <PestControlFormV2 />
        </CardContent>
      </Card>
    </div>
  )
}
