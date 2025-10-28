"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LayoutDashboard,
  CheckSquare,
  Mail,
  CreditCard,
  DollarSign,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  Bug,
  Calendar,
  CarIcon as CardIcon,
  Users,
  Database,
  Plane,
  Hotel,
  FileText,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: string[]
  countKey?: string
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: [
      "admin",
      "director",
      "hod",
      "marketing-head",
      "marketing-head-office",
      "marketing-staff",
      "regional-marketing",
      "regional-accounts",
      "accounts",
      "staff",
      "non-staff",
    ],
  },
  {
    label: "Pest Requests",
    href: "/dashboard/pest-requests",
    icon: Bug,
    roles: [
      "director",
      "hod",
      "marketing-head",
      "marketing-head-office",
      "marketing-staff",
      "regional-marketing",
      "staff",
      "non-staff",
    ],
    countKey: "pestRequests",
  },
  {
    label: "Meeting Requests",
    href: "/dashboard/meeting-requests",
    icon: Calendar,
    roles: [
      "director",
      "hod",
      "marketing-head",
      "marketing-head-office",
      "marketing-staff",
      "regional-marketing",
      "staff",
    ],
    countKey: "meetingRequests",
  },
  {
    label: "Business Cards",
    href: "/dashboard/card-requests",
    icon: CardIcon,
    roles: [
      "director",
      "hod",
      "marketing-head",
      "marketing-head-office",
      "marketing-staff",
      "regional-marketing",
      "staff",
    ],
    countKey: "cardRequests",
  },
  {
    label: "Flight Requests",
    href: "/dashboard/marketing/flights",
    icon: Plane,
    roles: ["marketing-head", "marketing-head-office", "marketing-staff"],
    countKey: "flightRequests",
  },
  {
    label: "Hotel Requests",
    href: "/dashboard/marketing/hotels",
    icon: Hotel,
    roles: ["marketing-head", "marketing-head-office", "marketing-staff"],
    countKey: "hotelRequests",
  },
  {
    label: "Estimates",
    href: "/dashboard/estimates",
    icon: FileText,
    roles: ["marketing-head", "marketing-head-office", "director"],
    countKey: "estimates",
  },
  {
    label: "Approvals",
    href: "/dashboard/approvals",
    icon: CheckSquare,
    roles: ["director", "hod", "marketing-head", "marketing-head-office"],
    countKey: "approvals",
  },
  {
    label: "Raise Invoice",
    href: "/dashboard/invoices/raise",
    icon: FileText,
    roles: ["accounts", "regional-accounts"],
  },
  {
    label: "All Invoices",
    href: "/dashboard/invoices",
    icon: CreditCard,
    roles: ["accounts", "regional-accounts", "director"],
  },
  {
    label: "Make Payment",
    href: "/dashboard/payments/new",
    icon: DollarSign,
    roles: ["accounts", "regional-accounts"],
  },
  {
    label: "Payment Summary",
    href: "/dashboard/payment-summary",
    icon: DollarSign,
    roles: ["marketing-head-office", "accounts", "regional-accounts", "director"],
  },
  {
    label: "All Chemicals",
    href: "/dashboard/chemicals",
    icon: Bug,
    roles: ["accounts", "regional-accounts"],
  },
  {
    label: "Client Details",
    href: "/dashboard/clients",
    icon: Users,
    roles: ["accounts", "regional-accounts"],
  },
  {
    label: "Send Payment Reminders",
    href: "/dashboard/payment-reminders",
    icon: Mail,
    roles: ["accounts", "regional-accounts"],
  },
  {
    label: "Communications",
    href: "/dashboard/communications",
    icon: Mail,
    roles: ["marketing-head", "marketing-head-office", "marketing-staff"],
  },
  {
    label: "User Management",
    href: "/dashboard/admin/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    label: "Role Management",
    href: "/dashboard/admin/roles",
    icon: Settings,
    roles: ["admin"],
  },
  {
    label: "Lookup Data",
    href: "/dashboard/admin/lookup",
    icon: Database,
    roles: ["admin"],
  },
  {
    label: "System Settings",
    href: "/dashboard/admin/settings",
    icon: Settings,
    roles: ["admin"],
  },
  {
    label: "Import/Export",
    href: "/dashboard/admin/import-export",
    icon: Database,
    roles: ["admin"],
  },
]

const getRoleTheme = (role: string) => {
  if (role === "admin") {
    return {
      bg: "bg-purple-900",
      text: "text-purple-50",
      accent: "bg-purple-800",
      hover: "hover:bg-purple-800/50",
      active: "bg-purple-700",
      border: "border-purple-700/30",
    }
  }
  if (role === "director") {
    return {
      bg: "bg-blue-900",
      text: "text-blue-50",
      accent: "bg-blue-800",
      hover: "hover:bg-blue-800/50",
      active: "bg-blue-700",
      border: "border-blue-700/30",
    }
  }
  if (role === "hod") {
    return {
      bg: "bg-indigo-900",
      text: "text-indigo-50",
      accent: "bg-indigo-800",
      hover: "hover:bg-indigo-800/50",
      active: "bg-indigo-700",
      border: "border-indigo-700/30",
    }
  }
  if (role.includes("marketing")) {
    return {
      bg: "bg-orange-900",
      text: "text-orange-50",
      accent: "bg-orange-800",
      hover: "hover:bg-orange-800/50",
      active: "bg-orange-700",
      border: "border-orange-700/30",
    }
  }
  if (role.includes("accounts")) {
    return {
      bg: "bg-emerald-900",
      text: "text-emerald-50",
      accent: "bg-emerald-800",
      hover: "hover:bg-emerald-800/50",
      active: "bg-emerald-700",
      border: "border-emerald-700/30",
    }
  }
  if (role === "staff") {
    return {
      bg: "bg-slate-800",
      text: "text-slate-50",
      accent: "bg-slate-700",
      hover: "hover:bg-slate-700/50",
      active: "bg-slate-600",
      border: "border-slate-600/30",
    }
  }
  // non-staff/client
  return {
    bg: "bg-teal-900",
    text: "text-teal-50",
    accent: "bg-teal-800",
    hover: "hover:bg-teal-800/50",
    active: "bg-teal-700",
    border: "border-teal-700/30",
  }
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, initialLoadComplete, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Only redirect if initial load is complete AND user is not authenticated
    // This prevents redirect during the initial session check
    if (initialLoadComplete && !loading && !user) {
      router.push("/")
    }
  }, [user, loading, initialLoadComplete, router])

  useEffect(() => {
    if (user) {
      fetchCounts()
      // Refresh counts every 30 seconds
      const interval = setInterval(fetchCounts, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchCounts = async () => {
    if (!user) return
    
    try {
      const res = await fetch(`/api/notifications/counts?role=${encodeURIComponent(user.role_name)}`)
      if (res.ok) {
        const data = await res.json()
        setCounts(data.counts || {})
      }
    } catch (error) {
      console.error("Error fetching counts:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const filteredNavItems = navItems.filter((item) => item.roles.includes(user.role_name))
  const theme = getRoleTheme(user.role_name)

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const handleSignOut = async () => {
    console.log("[v0] Logout button clicked")
    await signOut()
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform transition-all duration-200 ease-in-out lg:relative lg:translate-x-0",
          collapsed ? "w-16" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          theme.bg,
          theme.text,
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className={cn("flex h-16 items-center border-b px-6", theme.border, collapsed && "justify-center px-2")}>
            {!collapsed ? (
              <>
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", theme.active)}>
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="ml-3 flex-1">
                  <h1 className="text-sm font-bold leading-tight">QCC Tracker</h1>
                  <p className="text-xs opacity-70">Marketing & Accounts</p>
                </div>
              </>
            ) : (
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", theme.active)}>
                <Building2 className="h-6 w-6" />
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className={cn("lg:hidden", theme.hover)}
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Collapse toggle button for desktop */}
          <div className={cn("hidden lg:flex items-center border-b px-2 py-2", theme.border)}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed(!collapsed)}
              className={cn("w-full justify-center", theme.hover)}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            {filteredNavItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const count = item.countKey ? counts[item.countKey] : 0

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors relative",
                    collapsed && "justify-center px-2",
                    isActive ? theme.active : cn("opacity-80", theme.hover),
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      {count > 0 && (
                        <Badge variant="destructive" className="h-5 min-w-5 px-1 text-xs">
                          {count > 99 ? "99+" : count}
                        </Badge>
                      )}
                    </>
                  )}
                  {collapsed && count > 0 && (
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Self-Service Link - Not for non-staff role */}
          {user.role_name !== "non-staff" && (
            <div className={cn("border-t px-4 py-3", theme.border)}>
              {!collapsed ? (
                <a
                  href="https://request.qccapps.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    "opacity-80", theme.hover
                  )}
                >
                  <ExternalLink className="h-5 w-5 flex-shrink-0" />
                  <span className="flex-1">Self Service</span>
                </a>
              ) : (
                <a
                  href="https://request.qccapps.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "flex items-center justify-center rounded-lg px-2 py-2.5 transition-colors",
                    "opacity-80", theme.hover
                  )}
                  title="Self Service"
                >
                  <ExternalLink className="h-5 w-5" />
                </a>
              )}
            </div>
          )}

          {/* Help Console */}
          <div className={cn("border-t px-4 py-3", theme.border)}>
            {!collapsed ? (
              <button
                onClick={() => {
                  // This will open help console - implement your help system here
                  window.open("/help", "_blank")
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  "opacity-80", theme.hover
                )}
              >
                <HelpCircle className="h-5 w-5 flex-shrink-0" />
                <span className="flex-1">Help & Support</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  window.open("/help", "_blank")
                }}
                className={cn(
                  "flex w-full items-center justify-center rounded-lg px-2 py-2.5 transition-colors",
                  "opacity-80", theme.hover
                )}
                title="Help & Support"
              >
                <HelpCircle className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* User Info */}
          {!collapsed && (
            <div className={cn("border-t p-4", theme.border)}>
              <div className={cn("flex items-center gap-3 rounded-lg p-3", theme.accent)}>
                <Avatar className="h-10 w-10">
                  <AvatarFallback className={theme.active}>{getInitials(user.full_name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium">{user.full_name}</p>
                  <p className="truncate text-xs opacity-70">{user.role_display_name}</p>
                </div>
              </div>
            </div>
          )}
          {collapsed && (
            <div className={cn("border-t p-2", theme.border)}>
              <Avatar className="h-10 w-10 mx-auto">
                <AvatarFallback className={theme.active}>{getInitials(user.full_name)}</AvatarFallback>
              </Avatar>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b bg-accent/10 px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {navItems.find((item) => pathname.startsWith(item.href))?.label || "Dashboard"}
              </h2>
              <p className="text-xs text-muted-foreground">{user.department_name || user.role_display_name}</p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                    {getInitials(user.full_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden md:inline">{user.full_name}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div>
                  <p className="font-medium">{user.full_name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile">
                  <Settings className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  )
}
