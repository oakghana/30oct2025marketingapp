"use client"

import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Download, Trash2, Calendar, MapPin, Users, Clock } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function MeetingDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()

  const meeting = {
    id: params.id,
    title: "Client Meeting - Toyota Ghana",
    client: "Toyota Ghana - Kumasi",
    date: "2025-01-20",
    time: "10:00 AM",
    duration: "2 hours",
    location: "Head Office, Conference Room B",
    status: "scheduled",
    attendees: ["John Mensah", "Sarah Osei", "Kwame Asante", "Grace Mensah", "Peter Boateng"],
    purpose: "Quarterly Business Review",
    agenda: [
      "Review Q4 2024 performance",
      "Discuss Q1 2025 targets",
      "Present new service offerings",
      "Address client concerns",
      "Plan next steps",
    ],
    notes: "Client requested focus on cost optimization strategies. Bring updated pricing proposals.",
    createdBy: "Nicholas Awere",
    createdDate: "2025-01-15",
  }

  const handleDelete = () => {
    toast({
      title: "Meeting Deleted",
      description: "The meeting has been removed from your schedule.",
    })
    router.push("/dashboard/marketing/meetings")
  }

  const handleDownloadPDF = () => {
    toast({
      title: "Downloading PDF",
      description: "Meeting details are being downloaded...",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/marketing/meetings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{meeting.title}</h1>
            <p className="text-muted-foreground">Meeting ID: {meeting.id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/marketing/meetings/${meeting.id}/edit`}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
          <Button variant="outline" onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Meeting Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span className="font-medium">Date & Time</span>
                </div>
                <p className="text-foreground">
                  {meeting.date} at {meeting.time}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">Duration</span>
                </div>
                <p className="text-foreground">{meeting.duration}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="font-medium">Location</span>
                </div>
                <p className="text-foreground">{meeting.location}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span className="font-medium">Status</span>
                </div>
                <Badge variant={meeting.status === "completed" ? "default" : "secondary"}>{meeting.status}</Badge>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Client</h3>
              <p className="text-foreground">{meeting.client}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Purpose</h3>
              <p className="text-foreground">{meeting.purpose}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Agenda</h3>
              <ul className="list-disc list-inside space-y-1 text-foreground">
                {meeting.agenda.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">Notes</h3>
              <p className="text-foreground">{meeting.notes}</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Attendees</CardTitle>
              <CardDescription>{meeting.attendees.length} people</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {meeting.attendees.map((attendee, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {attendee
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                    <span className="text-sm text-foreground">{attendee}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Meeting Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">Created By:</span>
                <p className="font-medium text-foreground">{meeting.createdBy}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Created Date:</span>
                <p className="font-medium text-foreground">{meeting.createdDate}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
