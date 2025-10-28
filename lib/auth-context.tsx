"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@supabase/ssr"
import { useToast } from "@/hooks/use-toast"

interface UserProfile {
  id: string
  email: string
  full_name: string
  phone: string
  staff_number: string
  role_id: number
  role_name: string
  role_display_name: string
  department_id: number | null
  department_name: string | null
  location_id: number | null
  location_name: string | null
  rank: string | null
  user_type: string
  is_active: boolean
}

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  initialLoadComplete: boolean
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  initialLoadComplete: false,
  signOut: async () => {},
  refreshUser: async () => {},
})

let pendingProfileFetch: Promise<UserProfile | null> | null = null

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { toast } = useToast()
  const fetchAttempted = useRef(false)
  const initialLoadComplete = useRef(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const fetchUserProfile = async (userId: string): Promise<UserProfile | null> => {
    // If there's already a pending fetch, return that promise
    if (pendingProfileFetch) {
      console.log("[v0] Reusing pending profile fetch")
      return pendingProfileFetch
    }

    // Create a new fetch promise
    pendingProfileFetch = (async () => {
      try {
        console.log("[v0] Fetching user profile for:", userId)

        const response = await fetch("/api/auth/profile", {
          cache: "no-store",
        })

        if (!response.ok) {
          const errorText = await response.text()
          console.error("[v0] Profile fetch failed:", response.status, errorText)

          if (response.status === 401) {
            console.log("[v0] Session expired or invalid, signing out")
            // Clear the session
            await supabase.auth.signOut()
            setUser(null)

            if (!fetchAttempted.current) {
              toast({
                title: "Session Expired",
                description: "Your session has expired. Please log in again.",
                variant: "destructive",
              })
            }

            // Redirect to login
            router.push("/?error=session_expired")
            return null
          }

          if (!fetchAttempted.current) {
            toast({
              title: "Profile Loading Error",
              description: "Unable to load your profile. Please refresh the page or try logging in again.",
              variant: "destructive",
            })
          }

          return null
        }

        const profileData = await response.json()
        console.log("[v0] Profile loaded successfully:", profileData.email)
        return profileData
      } catch (error) {
        console.error("[v0] Error fetching profile:", error)
        return null
      } finally {
        // Clear the pending fetch after a short delay
        setTimeout(() => {
          pendingProfileFetch = null
        }, 1000)
      }
    })()

    return pendingProfileFetch
  }

  const refreshUser = async () => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()
    if (authUser) {
      const profile = await fetchUserProfile(authUser.id)
      setUser(profile)
    }
  }

  useEffect(() => {
    if (fetchAttempted.current) return
    fetchAttempted.current = true

    // Check current session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error("[v0] Session error:", error.message)
        setLoading(false)
        initialLoadComplete.current = true
        return
      }

      if (session?.user) {
        fetchUserProfile(session.user.id).then((profile) => {
          setUser(profile)
          setLoading(false)
          initialLoadComplete.current = true
        })
      } else {
        setLoading(false)
        initialLoadComplete.current = true
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await fetchUserProfile(session.user.id)
        setUser(profile)
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    router.push("/")
  }

  return <AuthContext.Provider value={{ user, loading, initialLoadComplete: initialLoadComplete.current, signOut, refreshUser }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
