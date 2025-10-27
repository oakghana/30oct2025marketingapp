"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Mail, Lock, AlertCircle, ChevronDown, ChevronUp } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import Image from "next/image"

export default function LandingPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  const [errorDetails, setErrorDetails] = useState<{
    type?: string
    code?: string
    message?: string
    field?: string
    hint?: string
    details?: string
  } | null>(null)
  const [showErrorDetails, setShowErrorDetails] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorDetails(null) // Clear previous errors

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })

      const data = await response.json()

      if (response.ok) {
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
            <p className="text-muted-foreground">Sign in to your account</p>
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
                    {errorDetails.code === "42501" && (
                      <div className="mt-2 pt-2 border-t border-destructive/20">
                        <p className="font-bold">RLS Permission Error</p>
                        <p className="mt-1">This is a Row Level Security policy issue. Run the RLS setup script:</p>
                        <code className="block mt-1 p-2 bg-background/50 rounded">
                          scripts/11-fix-rls-recursion.sql
                        </code>
                      </div>
                    )}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Account Access</CardTitle>
              <CardDescription>Login to continue</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register" disabled>
                    Register
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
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

                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Signing in..." : "Sign In"}
                    </Button>

                    <div className="space-y-2 pt-4 border-t">
                      <p className="text-xs text-center text-muted-foreground">Test Accounts:</p>
                      <p className="text-xs text-center text-muted-foreground">
                        Admin: ohemengappiah@qccgh.com / ghana
                      </p>
                      <p className="text-xs text-center text-muted-foreground">Marketing: yp@gmail.com / password</p>
                    </div>

                    <p className="text-xs text-center text-muted-foreground mt-4">
                      Need to set up admin accounts?{" "}
                      <Link href="/create-admin" className="underline font-medium">
                        Create Admin Accounts
                      </Link>
                    </p>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="mt-12 border-t bg-muted/30 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025 Quality Control Company Limited. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
