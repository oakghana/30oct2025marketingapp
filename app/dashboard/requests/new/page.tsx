"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { PestControlForm } from "@/components/requests/pest-control-form"
import { MeetingForm } from "@/components/requests/meeting-form"
import { BusinessCardForm } from "@/components/requests/business-card-form"
import { getCurrentUser } from "@/lib/mock-auth"

export default function NewRequestPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState("pest-control")
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    setUserRole(user?.role || null)

    // Set active tab from URL parameter if provided
    const type = searchParams.get("type")
    if (type) {
      setActiveTab(type)
    }
  }, [searchParams])

  const isClient = userRole === "client"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/requests">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Request</h1>
          <p className="text-muted-foreground mt-1">Create a new service request</p>
        </div>
      </div>

      {/* Request Forms */}
      <Card>
        <CardHeader>
          <CardTitle>Select Request Type</CardTitle>
          <CardDescription>Choose the type of service you need</CardDescription>
        </CardHeader>
        <CardContent>
          {isClient ? (
            <div className="mt-6">
              <PestControlForm />
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pest-control">Pest Control</TabsTrigger>
                <TabsTrigger value="meeting">Meeting</TabsTrigger>
                <TabsTrigger value="business-cards">Business Cards</TabsTrigger>
              </TabsList>

              <TabsContent value="pest-control" className="mt-6">
                <PestControlForm />
              </TabsContent>

              <TabsContent value="meeting" className="mt-6">
                <MeetingForm />
              </TabsContent>

              <TabsContent value="business-cards" className="mt-6">
                <BusinessCardForm />
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
