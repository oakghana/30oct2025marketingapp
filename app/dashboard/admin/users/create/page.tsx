"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createUserWithAuth } from "@/app/actions/user-actions"
import { useToast } from "@/hooks/use-toast"

export default function CreateUserPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    employeeId: "",
    userType: "",
    workflowRole: "",
    location: "",
    department: "",
    rank: "",
    hodId: "",
    permissions: {
      canApproveRequests: false,
      canProcessRequests: false,
      canInvoice: false,
      canAdmin: false,
    },
  })

  const showDepartmentAndRank = formData.userType !== "non-staff"

  const handleUserTypeChange = (value: string) => {
    if (value === "non-staff") {
      setFormData({
        ...formData,
        userType: value,
        department: "",
        rank: "",
        permissions: {
          canApproveRequests: false,
          canProcessRequests: false,
          canInvoice: false,
          canAdmin: false,
        },
      })
    } else {
      setFormData({ ...formData, userType: value })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      console.log("[v0] Submitting user creation:", formData.email)

      const result = await createUserWithAuth(formData)

      if (result.success) {
        toast({
          title: "Success",
          description: "User created successfully! They can now log in with their credentials.",
        })
        router.push("/dashboard/admin/users")
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create user",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("[v0] User creation error:", error)
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/admin/users">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Create User</h1>
          <p className="text-muted-foreground mt-1">Add a new user to the system</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
            <CardDescription>Enter the details for the new user account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                />
              </div>
            </div>

            {/* User Type & Role */}
            <div className="space-y-2">
              <Label htmlFor="userType">User Type *</Label>
              <Select value={formData.userType} onValueChange={handleUserTypeChange}>
                <SelectTrigger id="userType">
                  <SelectValue placeholder="Select user type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="staff">Staff User</SelectItem>
                  <SelectItem value="non-staff">Non-Staff - Client/External User</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {formData.userType === "non-staff" &&
                  "Non-staff users can only submit pest control requests. No additional permissions available."}
              </p>
            </div>

            {showDepartmentAndRank && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="workflowRole">Workflow Role *</Label>
                  <Select
                    value={formData.workflowRole}
                    onValueChange={(value) => setFormData({ ...formData, workflowRole: value })}
                  >
                    <SelectTrigger id="workflowRole">
                      <SelectValue placeholder="Select workflow role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff User</SelectItem>
                      <SelectItem value="marketing">Marketing Staff</SelectItem>
                      <SelectItem value="accounts">Accounts Staff</SelectItem>
                      <SelectItem value="regional-accounts">Regional Accounts</SelectItem>
                      <SelectItem value="hod">Head of Department</SelectItem>
                      <SelectItem value="director">Director</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Select
                      value={formData.location}
                      onValueChange={(value) => setFormData({ ...formData, location: value })}
                    >
                      <SelectTrigger id="location">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="head-office">Head Office</SelectItem>
                        <SelectItem value="accra">Accra</SelectItem>
                        <SelectItem value="kumasi">Kumasi</SelectItem>
                        <SelectItem value="takoradi">Takoradi</SelectItem>
                        <SelectItem value="tamale">Tamale</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      value={formData.department}
                      onValueChange={(value) => setFormData({ ...formData, department: value })}
                    >
                      <SelectTrigger id="department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="operations">Operations</SelectItem>
                        <SelectItem value="administration">Administration</SelectItem>
                        <SelectItem value="executive">Executive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rank">Rank</Label>
                    <Select value={formData.rank} onValueChange={(value) => setFormData({ ...formData, rank: value })}>
                      <SelectTrigger id="rank">
                        <SelectValue placeholder="Select rank" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="senior-staff">Senior Staff</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="deputy-manager">Deputy Manager</SelectItem>
                        <SelectItem value="hod">HOD</SelectItem>
                        <SelectItem value="director">Director</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {formData.workflowRole === "staff" && (
                  <div className="space-y-2">
                    <Label htmlFor="hodId">Assign to HOD</Label>
                    <Select
                      value={formData.hodId}
                      onValueChange={(value) => setFormData({ ...formData, hodId: value })}
                    >
                      <SelectTrigger id="hodId">
                        <SelectValue placeholder="Select HOD for approval workflow" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hod-1">Kofi Asante - Marketing</SelectItem>
                        <SelectItem value="hod-2">Ama Mensah - Finance</SelectItem>
                        <SelectItem value="hod-3">Kwame Boateng - Operations</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Staff requests will be routed to this HOD for approval before marketing
                    </p>
                  </div>
                )}
              </>
            )}

            {formData.userType === "non-staff" ? (
              <div className="space-y-2">
                <Label>Permissions</Label>
                <div className="rounded-lg border p-4 bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    Non-staff users can only submit pest control requests. No additional permissions available.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="canApproveRequests"
                      checked={formData.permissions.canApproveRequests}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          permissions: { ...formData.permissions, canApproveRequests: checked as boolean },
                        })
                      }
                    />
                    <label
                      htmlFor="canApproveRequests"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Can Approve Requests
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="canProcessRequests"
                      checked={formData.permissions.canProcessRequests}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          permissions: { ...formData.permissions, canProcessRequests: checked as boolean },
                        })
                      }
                    />
                    <label
                      htmlFor="canProcessRequests"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Can Process Requests
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="canInvoice"
                      checked={formData.permissions.canInvoice}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          permissions: { ...formData.permissions, canInvoice: checked as boolean },
                        })
                      }
                    />
                    <label
                      htmlFor="canInvoice"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Can Invoice
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="canAdmin"
                      checked={formData.permissions.canAdmin}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          permissions: { ...formData.permissions, canAdmin: checked as boolean },
                        })
                      }
                    />
                    <label
                      htmlFor="canAdmin"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Can Admin
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating User...
                  </>
                ) : (
                  "Create User"
                )}
              </Button>
              <Button type="button" variant="outline" asChild disabled={isLoading}>
                <Link href="/dashboard/admin/users">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
