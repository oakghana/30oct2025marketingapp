"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Calendar, Search, Plus, Eye, Edit, Trash2, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface MeetingRequest {
  id: string
  title: string
  description: string | null
  meeting_date: string | null
  location: string | null
  status: string
  attendees?: string[] | null
  request_number?: string | null
  created_at?: string | null
}

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  scheduled: "secondary",
  approved: "default",
  completed: "outline",
  cancelled: "destructive",
}

export default function MeetingsPage() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [meetings, setMeetings] = useState<MeetingRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMeetings = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch("/api/meeting-requests", { cache: "no-store" })
        if (!response.ok) {
          throw new Error("Unable to load meeting requests")
        }
        const payload = await response.json()
        const data = Array.isArray(payload) ? payload : payload.data || []
        setMeetings(data)
      } catch (err: any) {
        console.error("[v0] Failed to fetch meetings:", err)
        setError(err?.message || "Failed to fetch meetings")
      } finally {
        setLoading(false)
      }
    }

    fetchMeetings()
  }, [])

  const filteredMeetings = useMemo(() => {
    if (!searchTerm) return meetings
    const term = searchTerm.toLowerCase()
    return meetings.filter((meeting) => {
      const fields = [
        meeting.title,
        meeting.location || "",
        meeting.request_number || "",
        meeting.description || "",
      ]
      return fields.some((field) => field.toLowerCase().includes(term))
    })
  }, [meetings, searchTerm])

  const upcomingCount = useMemo(() => {
    const now = Date.now()
    return meetings.filter((meeting) => {
      if (!meeting.meeting_date) return false
      const dateValue = new Date(meeting.meeting_date).getTime()
      return !Number.isNaN(dateValue) && dateValue >= now && meeting.status !== "completed"
    }).length
  }, [meetings])

  const completedCount = useMemo(() => meetings.filter((meeting) => meeting.status === "completed").length, [meetings])

  const totalAttendees = useMemo(
    () => meetings.reduce((sum, meeting) => sum + (Array.isArray(meeting.attendees) ? meeting.attendees.length : 0), 0),
    [meetings],
  )

  const formatMeetingDate = (value: string | null) => {
    if (!value) return "TBD"
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
      return "TBD"
    }
    return date.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    })
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this meeting request?")) {
      return
    }

    try {
      const response = await fetch(`/api/meeting-requests/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body?.error || "Unable to delete meeting request")
      }

      toast({
        title: "Meeting Cancelled",
        description: "The meeting request was successfully cancelled.",
      })
      setMeetings((current) => current.filter((meeting) => meeting.id !== id))
    } catch (error: any) {
      console.error("[v0] Failed to delete meeting:", error)
      toast({
        title: "Unable to cancel meeting",
        description: error?.message || "Try again or contact an administrator if the issue persists.",
        variant: "destructive",
      })
    }
  }

  const handleDownloadPDF = (id: string) => {
    toast({
      title: "Coming Soon",
      description: "Meeting PDF exports will be available in a future update.",
    })
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading meetings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Meetings</h1>
          <p className="text-muted-foreground">Track upcoming and completed meetings without mock data.</p>
        </div>
        <Link href="/dashboard/marketing/meetings/new">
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
            <div className="text-2xl font-bold">{upcomingCount}</div>
            <p className="text-xs text-muted-foreground">Based on scheduled dates</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
            <p className="text-xs text-muted-foreground">Marked as completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Recorded Attendees</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendees}</div>
            <p className="text-xs text-muted-foreground">From captured attendee lists</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Meetings</CardTitle>
              <CardDescription>
                {error ? error : `${filteredMeetings.length} meeting${filteredMeetings.length === 1 ? "" : "s"} found`}
              </CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, location, or reference"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredMeetings.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold">No meetings match your search</h3>
              <p className="text-sm text-muted-foreground">Adjust your filters or create a new meeting request.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMeetings.map((meeting) => (
                <Card key={meeting.id} className="transition-shadow hover:shadow-md">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-semibold text-foreground">{meeting.title}</h3>
                          <Badge variant={STATUS_VARIANTS[meeting.status] || "secondary"}>{meeting.status}</Badge>
                          {meeting.request_number && (
                            <span className="text-xs font-medium text-muted-foreground">Ref: {meeting.request_number}</span>
                          )}
                        </div>
                        <div className="grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
                          <div>
                            <span className="font-medium text-foreground">Scheduled:</span> {formatMeetingDate(meeting.meeting_date)}
                          </div>
                          <div>
                            <span className="font-medium text-foreground">Location:</span> {meeting.location || "Not provided"}
                          </div>
                          <div>
                            <span className="font-medium text-foreground">Attendees:</span>{" "}
                            {Array.isArray(meeting.attendees) && meeting.attendees.length > 0
                              ? meeting.attendees.join(", ")
                              : "Not specified"}
                          </div>
                          <div>
                            <span className="font-medium text-foreground">Created:</span>{" "}
                            {formatMeetingDate(meeting.created_at || null)}
                          </div>
                        </div>
                        {meeting.description && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">Details:</span> {meeting.description}
                          </p>
                        )}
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
                            Export (coming soon)
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(meeting.id)} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Cancel Meeting
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
