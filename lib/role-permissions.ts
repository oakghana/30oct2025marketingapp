"use client"

import type { UserRole } from "./mock-auth"

export interface RolePermissions {
  canViewAllLocations: boolean
  canViewAllRegions: boolean
  canViewOwnLocationOnly: boolean
  canViewOwnRequestsOnly: boolean
  canApprove: boolean
  canManageUsers: boolean
  canAccessFinancials: boolean
  scope: "global" | "regional" | "location" | "own"
}

export function getRolePermissions(role: UserRole): RolePermissions {
  const permissions: Record<UserRole, RolePermissions> = {
    admin: {
      canViewAllLocations: true,
      canViewAllRegions: true,
      canViewOwnLocationOnly: false,
      canViewOwnRequestsOnly: false,
      canApprove: true,
      canManageUsers: true,
      canAccessFinancials: true,
      scope: "global",
    },
    director: {
      canViewAllLocations: true,
      canViewAllRegions: true,
      canViewOwnLocationOnly: false,
      canViewOwnRequestsOnly: false,
      canApprove: true,
      canManageUsers: false,
      canAccessFinancials: true,
      scope: "global",
    },
    hod: {
      canViewAllLocations: false,
      canViewAllRegions: false,
      canViewOwnLocationOnly: true,
      canViewOwnRequestsOnly: false,
      canApprove: true,
      canManageUsers: false,
      canAccessFinancials: false,
      scope: "location",
    },
    marketing: {
      canViewAllLocations: false,
      canViewAllRegions: true,
      canViewOwnLocationOnly: false,
      canViewOwnRequestsOnly: false,
      canApprove: false,
      canManageUsers: false,
      canAccessFinancials: false,
      scope: "regional",
    },
    accounts: {
      canViewAllLocations: true,
      canViewAllRegions: true,
      canViewOwnLocationOnly: false,
      canViewOwnRequestsOnly: false,
      canApprove: false,
      canManageUsers: false,
      canAccessFinancials: true,
      scope: "global",
    },
    staff: {
      canViewAllLocations: false,
      canViewAllRegions: false,
      canViewOwnLocationOnly: true,
      canViewOwnRequestsOnly: false,
      canApprove: false,
      canManageUsers: false,
      canAccessFinancials: false,
      scope: "location",
    },
    client: {
      canViewAllLocations: false,
      canViewAllRegions: false,
      canViewOwnLocationOnly: false,
      canViewOwnRequestsOnly: true,
      canApprove: false,
      canManageUsers: false,
      canAccessFinancials: false,
      scope: "own",
    },
  }

  return permissions[role]
}

export function filterDataByRole<T extends { location?: string; createdBy?: string; region?: string }>(
  data: T[],
  userRole: UserRole,
  userLocation?: string,
  userId?: string,
  userRegion?: string,
): T[] {
  const permissions = getRolePermissions(userRole)

  if (permissions.scope === "global") {
    return data
  }

  if (permissions.scope === "regional" && userRegion) {
    return data.filter((item) => item.region === userRegion || item.location === userLocation)
  }

  if (permissions.scope === "location" && userLocation) {
    return data.filter((item) => item.location === userLocation)
  }

  if (permissions.scope === "own" && userId) {
    return data.filter((item) => item.createdBy === userId)
  }

  return []
}
