"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

export function BusinessCardForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [department, setDepartment] = useState("")
  const [quantity, setQuantity] = useState("")
  const [cardType, setCardType] = useState("")
  const [urgency, setUrgency] = useState("")

  const [departments, setDepartments] = useState<Array<{ id: number; name: string }>>([])
  const [loadingDepartments, setLoadingDepartments] = useState(true)

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch("/api/lookup/departments")
        if (response.ok) {
          setDepartments(await response.json())
        }
      } catch (error) {
        console.error("[v0] Error fetching departments:", error)
        toast({
          title: "Warning",
          description: "Unable to load departments",
          variant: "destructive",
        })
      } finally {
        setLoadingDepartments(false)
      }
    }

    fetchDepartments()
  }, [toast])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    toast({
      title: "Request Submitted",
      description: "Your business card request has been submitted for approval.",
    })

    setIsSubmitting(false)
    router.push("/dashboard/requests")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="employee-name">Employee Name</Label>
          <Input id="employee-name" placeholder="e.g., John Mensah" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="job-title">Job Title</Label>
          <Input id="job-title" placeholder="e.g., Marketing Manager" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Select value={department} onValueChange={setDepartment} disabled={loadingDepartments}>
            <SelectTrigger id="department">
              <SelectValue placeholder={loadingDepartments ? "Loading..." : "Select department"} />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id.toString()}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Select value={quantity} onValueChange={setQuantity}>
            <SelectTrigger id="quantity">
              <SelectValue placeholder="Select quantity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="100">100 cards</SelectItem>
              <SelectItem value="250">250 cards</SelectItem>
              <SelectItem value="500">500 cards</SelectItem>
              <SelectItem value="1000">1000 cards</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input id="phone" type="tel" placeholder="+233 XX XXX XXXX" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" type="email" placeholder="name@qcc.com" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="card-type">Card Type</Label>
          <Select value={cardType} onValueChange={setCardType}>
            <SelectTrigger id="card-type">
              <SelectValue placeholder="Select card type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard (Matte)</SelectItem>
              <SelectItem value="glossy">Glossy Finish</SelectItem>
              <SelectItem value="premium">Premium (Textured)</SelectItem>
              <SelectItem value="embossed">Embossed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="urgency">Urgency</Label>
          <Select value={urgency} onValueChange={setUrgency}>
            <SelectTrigger id="urgency">
              <SelectValue placeholder="Select urgency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard (2 weeks)</SelectItem>
              <SelectItem value="rush">Rush (1 week)</SelectItem>
              <SelectItem value="urgent">Urgent (3 days)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="estimated-cost">Estimated Cost (GHS)</Label>
          <Input id="estimated-cost" type="number" placeholder="e.g., 500" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="additional-info">Additional Information</Label>
        <Textarea
          id="additional-info"
          placeholder="Any additional details about the card design, special requirements, or delivery instructions..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="design-notes">Design Notes</Label>
        <Textarea
          id="design-notes"
          placeholder="Specify any design preferences, logo placement, color schemes, or reference existing designs..."
          rows={3}
        />
      </div>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Request"}
        </Button>
      </div>
    </form>
  )
}
