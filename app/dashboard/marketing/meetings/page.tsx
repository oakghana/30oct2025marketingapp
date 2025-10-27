"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Calendar, Search, Plus, Eye, Edit, Trash2, Download } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const mockMeetings = [
  {
    id: "MTG-001",
    title: "Client Meeting - Toyota Ghana",
    client: "Toyota Ghana - Kumasi",
    date: "2025-01-20",
    time: "10:00 AM",
    location: "Head Office",
    status: "scheduled",
    attendees: 5,
    purpose: "Quarterly Business Review",
  },
  {
    id: "MTG-002",
    title: "Team Planning Session",
    client: "Internal",
    date: "2025-01-22",
    time: "2:00 PM",
    location: "Conference Room A",
    status: "scheduled",
    attendees: 8,
    purpose: "Q1 Strategy Planning",
  },
  {
    id: "MTG-003",
    title: "Product Demo - Ecobank",
    client: "Ecobank - Suame",
    date: "2025-01-18",
    time: "11:00 AM",
    location: "Client Site",
    status: "completed",
    attendees: 3,
    purpose: "New Product Demonstration",
  },
]

export default function MeetingsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  const filteredMeetings = mockMeetings.filter(
    (meeting) =>
      meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      meeting.client.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDelete = (id: string) => {
    toast({
      title: "Meeting Deleted",
      description: "The meeting has been removed from your schedule.",
    })
  }

  const handleDownloadPDF = (id: string) => {
    toast({
      title: "Downloading PDF",
      description: "Meeting details are being downloaded...",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Meetings</h1>
          <p className="text-muted-foreground">Manage your meeting schedule</p>
        </div>
        <Link href="/dashboard/requests/new?type=meeting">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Schedule Meeting
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMeetings.filter((m) => m.status === "scheduled").length}</div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMeetings.filter((m) => m.status === "completed").length}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Attendees</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockMeetings.reduce((sum, m) => sum + m.attendees, 0)}</div>
            <p className="text-xs text-muted-foreground">Across all meetings</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Meetings</CardTitle>
              <CardDescription>View and manage your meetings</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search meetings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredMeetings.map((meeting) => (
              <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{meeting.title}</h3>
                        <Badge variant={meeting.status === "completed" ? "default" : "secondary"}>
                          {meeting.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Client:</span> {meeting.client}
                        </div>
                        <div>
                          <span className="font-medium">Date:</span> {meeting.date} at {meeting.time}
                        </div>
                        <div>
                          <span className="font-medium">Location:</span> {meeting.location}
                        </div>
                        <div>
                          <span className="font-medium">Attendees:</span> {meeting.attendees}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Purpose:</span> {meeting.purpose}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          Actions
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/marketing/meetings/${meeting.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/marketing/meetings/${meeting.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadPDF(meeting.id)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(meeting.id)} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
