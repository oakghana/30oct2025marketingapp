"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Mail, Lock, AlertCircle, ChevronDown, ChevronUp, User, Phone, Building2, MapPin } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Image from "next/image"

export default function LandingPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("login")
  const router = useRouter()
  const { toast } = useToast()

  // Login state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [useOTP, setUseOTP] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState("")

  // Registration state
  const [regEmail, setRegEmail] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [regFullName, setRegFullName] = useState("")
  const [regPhone, setRegPhone] = useState("")
  const [regDepartment, setRegDepartment] = useState("")
  const [regLocation, setRegLocation] = useState("")

  // Lookup data
  const [departments, setDepartments] = useState<any[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [lookupError, setLookupError] = useState<string | null>(null)

  const [errorDetails, setErrorDetails] = useState<{
    type?: string
    code?: string
    message?: string
    field?: string
    hint?: string
    details?: string
  } | null>(null)
  const [showErrorDetails, setShowErrorDetails] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const error = params.get("error")

    if (error === "session_expired") {
      toast({
        title: "Session Expired",
        description: "Your session has expired. Please log in again to continue.",
        variant: "destructive",
      })
      // Clear the error from URL
      window.history.replaceState({}, "", "/")
    } else if (error === "profile_access_denied") {
      toast({
        title: "Database Permission Error",
        description:
          "Unable to load your profile due to database permissions. Please ask your administrator to run the RLS setup script (24-fix-user-profiles-rls.sql) from the admin lookup page.",
        variant: "destructive",
        duration: 15000,
      })

      // Clear the error from URL
      window.history.replaceState({}, "", "/")
    }
  }, [toast])

  useEffect(() => {
    if (activeTab === "register") {
      fetchLookupData()
    }
  }, [activeTab])

  const fetchLookupData = async () => {
    try {
      const [deptRes, locRes] = await Promise.all([fetch("/api/lookup/departments"), fetch("/api/lookup/locations")])

      if (deptRes.ok && locRes.ok) {
        const deptData = await deptRes.json()
        const locData = await locRes.json()
        setDepartments(deptData)
        setLocations(locData)
        setLookupError(null)
      } else {
        setLookupError("Unable to load departments and locations. Please contact your administrator.")
      }
    } catch (error) {
      setLookupError("Network error loading form data. Please try again.")
    }
  }

  const handleOTPLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorDetails(null)

    try {
      const response = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.toLowerCase().trim() }),
      })

      const data = await response.json()

      if (response.ok) {
        setOtpSent(true)
      } else {
        toast({
          title: "OTP Failed",
          description: data.error || "Unable to send OTP",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "Unable to reach the server",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorDetails(null)

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.toLowerCase().trim(), token: otpCode }),
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem("mockUserRole", data.user.role)
        localStorage.setItem("mockUserId", data.user.id)
        localStorage.setItem("mockUserActive", data.user.is_active)

        if (data.user.is_active) {
          router.push("/dashboard")
        } else {
          router.push("/welcome")
        }
      } else {
        toast({
          title: "Verification Failed",
          description: data.error || "Invalid OTP code",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "Unable to reach the server",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorDetails(null)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.toLowerCase().trim(), password: loginPassword }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Login Successful",
          description: "Redirecting to your dashboard...",
        })

        if (data.warnings) {
          toast({
            title: "Login Successful (with warnings)",
            description: `Logged in, but ${data.warnings.field} had issues. Using fallback data.`,
            variant: "default",
          })
        }

        localStorage.setItem("mockUserRole", data.user.role)
        localStorage.setItem("mockUserId", data.user.id)
        localStorage.setItem("mockUserActive", data.user.is_active)

        if (data.user.is_active) {
          router.push("/dashboard")
        } else {
          router.push("/welcome")
        }
      } else {
        setErrorDetails(data.errorDetails || null)
        toast({
          title: "Login Failed",
          description: data.errorDetails?.message || data.error || "Invalid credentials",
          variant: "destructive",
        })
      }
    } catch (error) {
      setErrorDetails({
        type: "NETWORK_ERROR",
        message: "Failed to connect to the server",
        hint: "Please check your internet connection and try again.",
      })

      toast({
        title: "Connection Error",
        description: "Unable to reach the server",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorDetails(null)

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: regEmail.toLowerCase().trim(),
          password: regPassword,
          full_name: regFullName,
          phone: regPhone,
          department_id: Number.parseInt(regDepartment),
          location_id: Number.parseInt(regLocation),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Registration Successful",
          description: "Your account has been created. Please wait for admin approval.",
        })
        setActiveTab("login")
        setLoginEmail(regEmail)
      } else {
        setErrorDetails(data.errorDetails || null)
        toast({
          title: "Registration Failed",
          description: data.error || "Unable to create account",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "Unable to reach the server",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <header className="border-b bg-accent/10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pngtree-flat-style-cocoa-bean-icon-with-chocolate-cream-on-black-round-background-vector-png-image_41567620-ms4NXHcQ6nplGhMFFC0Fik3B40TuWj.jpg"
                alt="QCC Logo"
                width={48}
                height={48}
                className="rounded-full"
                priority
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Quality Control Company Limited</h1>
              <p className="text-sm text-muted-foreground">Marketing & Account Tracker</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <div className="mb-6 flex justify-center">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pngtree-flat-style-cocoa-bean-icon-with-chocolate-cream-on-black-round-background-vector-png-image_41567620-ms4NXHcQ6nplGhMFFC0Fik3B40TuWj.jpg"
                alt="QCC Logo"
                width={80}
                height={80}
                className="rounded-full shadow-lg"
                priority
              />
            </div>
            <h2 className="mb-2 text-3xl font-bold tracking-tight text-foreground">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to your account or register</p>
          </div>

          {errorDetails && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="flex items-center justify-between">
                <span>{errorDetails.type?.replace(/_/g, " ") || "Error"}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 hover:bg-transparent"
                  onClick={() => setShowErrorDetails(!showErrorDetails)}
                >
                  {showErrorDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </AlertTitle>
              <AlertDescription className="space-y-2">
                <p>{errorDetails.message}</p>
                {errorDetails.hint && <p className="text-sm italic">{errorDetails.hint}</p>}

                {showErrorDetails && (
                  <div className="mt-3 space-y-1 rounded-md bg-destructive/10 p-3 text-xs font-mono">
                    {errorDetails.code && (
                      <p>
                        <strong>Error Code:</strong> {errorDetails.code}
                      </p>
                    )}
                    {errorDetails.field && (
                      <p>
                        <strong>Field:</strong> {errorDetails.field}
                      </p>
                    )}
                    {errorDetails.details && (
                      <p>
                        <strong>Details:</strong> {errorDetails.details}
                      </p>
                    )}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Account Access</CardTitle>
              <CardDescription>Login or register to continue</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  {otpSent ? (
                    <form onSubmit={handleVerifyOTP} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="otp-code">Enter OTP Code</Label>
                        <p className="text-sm text-muted-foreground mb-2">
                          We've sent a 6-digit code to <strong>{loginEmail}</strong>
                        </p>
                        <Input
                          id="otp-code"
                          type="text"
                          placeholder="Enter 6-digit code"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          maxLength={6}
                          className="text-center text-2xl tracking-widest"
                          required
                        />
                      </div>

                      <Button type="submit" className="w-full" disabled={isLoading || otpCode.length !== 6}>
                        {isLoading ? "Verifying..." : "Verify OTP"}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        className="w-full bg-transparent"
                        onClick={() => {
                          setOtpSent(false)
                          setOtpCode("")
                        }}
                      >
                        Back to Login
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={useOTP ? handleOTPLogin : handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="login-email"
                            type="email"
                            placeholder="your.email@qccgh.com"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      {!useOTP && (
                        <div className="space-y-2">
                          <Label htmlFor="login-password">Password</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="login-password"
                              type="password"
                              placeholder="Enter your password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              className="pl-10"
                              required
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <Button
                          type="button"
                          variant="link"
                          className="p-0 h-auto text-sm"
                          onClick={() => setUseOTP(!useOTP)}
                        >
                          {useOTP ? "Use password instead" : "Use OTP instead"}
                        </Button>
                      </div>

                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Processing..." : useOTP ? "Send OTP" : "Sign In"}
                      </Button>
                    </form>
                  )}
                </TabsContent>

                <TabsContent value="register">
                  {lookupError ? (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Setup Required</AlertTitle>
                      <AlertDescription>{lookupError}</AlertDescription>
                    </Alert>
                  ) : (
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="reg-name">Full Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="reg-name"
                            type="text"
                            placeholder="John Doe"
                            value={regFullName}
                            onChange={(e) => setRegFullName(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reg-email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="reg-email"
                            type="email"
                            placeholder="your.email@qccgh.com"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reg-password">Password</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="reg-password"
                            type="password"
                            placeholder="Create a password"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reg-phone">Phone</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="reg-phone"
                            type="tel"
                            placeholder="+233 XX XXX XXXX"
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reg-department">Department</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
                          <Select value={regDepartment} onValueChange={setRegDepartment} required>
                            <SelectTrigger className="pl-10">
                              <SelectValue placeholder="Select department" />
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
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reg-location">Location</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
                          <Select value={regLocation} onValueChange={setRegLocation} required>
                            <SelectTrigger className="pl-10">
                              <SelectValue placeholder="Select location" />
                            </SelectTrigger>
                            <SelectContent>
                              {locations.map((loc) => (
                                <SelectItem key={loc.id} value={loc.id.toString()}>
                                  {loc.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Creating Account..." : "Register"}
                      </Button>

                      <p className="text-xs text-center text-muted-foreground">
                        Your account will be reviewed by an administrator before activation
                      </p>
                    </form>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="mt-12 border-t bg-muted/30 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025 Quality Control Company Limited - ITD. All rights reserved TO OAK.</p>
          <p className="mt-2 text-xs">Version 1.1.28</p>
        </div>
      </footer>
    </div>
  )
}
