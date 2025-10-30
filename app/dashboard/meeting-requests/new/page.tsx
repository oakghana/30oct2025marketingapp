"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MeetingForm } from "@/components/requests/meeting-form"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NewMeetingRequestPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/meeting-requests">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">New Meeting Request</h1>
          <p className="text-muted-foreground mt-1">Submit a new meeting request for approval</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Meeting Details</CardTitle>
          <CardDescription>
            Fill in the meeting information below. Fields marked with * are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MeetingForm onSuccessRedirect="/dashboard/meeting-requests" />
        </CardContent>
      </Card>
    </div>
  )
}
