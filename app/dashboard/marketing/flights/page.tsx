"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plane, Search, Plus, Eye, Edit, Trash2, Download } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const mockFlights = [
  {
    id: "FLT-001",
    passenger: "Nicholas Awere",
    from: "Accra (ACC)",
    to: "Lagos (LOS)",
    departureDate: "2025-02-15",
    returnDate: "2025-02-18",
    class: "Business",
    status: "booked",
    purpose: "Client Meeting",
    estimatedCost: "GHS 4,500",
  },
  {
    id: "FLT-002",
    passenger: "Sarah Osei",
    from: "Kumasi (KMS)",
    to: "Accra (ACC)",
    departureDate: "2025-02-10",
    returnDate: "2025-02-10",
    class: "Economy",
    status: "pending",
    purpose: "Head Office Meeting",
    estimatedCost: "GHS 800",
  },
]

export default function FlightsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  const filteredFlights = mockFlights.filter(
    (flight) =>
      flight.passenger.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flight.to.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDelete = (id: string) => {
    toast({
      title: "Flight Request Deleted",
      description: "The flight request has been removed.",
    })
  }

  const handleDownloadPDF = (id: string) => {
    toast({
      title: "Downloading PDF",
      description: "Flight details are being downloaded...",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Flight Requests</h1>
          <p className="text-muted-foreground">Manage flight bookings and travel requests</p>
        </div>
        <Link href="/dashboard/requests/new?type=flight">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Flight Request
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockFlights.filter((f) => f.status === "pending").length}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Booked Flights</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockFlights.filter((f) => f.status === "booked").length}</div>
            <p className="text-xs text-muted-foreground">Confirmed bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">GHS 5,300</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Flight Requests</CardTitle>
              <CardDescription>View and manage flight bookings</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search flights..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredFlights.map((flight) => (
              <Card key={flight.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">
                          {flight.from} → {flight.to}
                        </h3>
                        <Badge variant={flight.status === "booked" ? "default" : "secondary"}>{flight.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Passenger:</span> {flight.passenger}
                        </div>
                        <div>
                          <span className="font-medium">Class:</span> {flight.class}
                        </div>
                        <div>
                          <span className="font-medium">Departure:</span> {flight.departureDate}
                        </div>
                        <div>
                          <span className="font-medium">Return:</span> {flight.returnDate}
                        </div>
                        <div>
                          <span className="font-medium">Purpose:</span> {flight.purpose}
                        </div>
                        <div>
                          <span className="font-medium">Cost:</span> {flight.estimatedCost}
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          Actions
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/marketing/flights/${flight.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/marketing/flights/${flight.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadPDF(flight.id)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(flight.id)} className="text-destructive">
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
