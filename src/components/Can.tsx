"use client";

import { useAuth } from "@/contexts/AuthContext";

interface Props {
  permission?: string;
  permissions?: string[];
  role?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function Can({ permission, permissions, role, fallback = null, children }: Props) {
  const { user, can, canAny } = useAuth();
  if (!user) return <>{fallback}</>;
  if (role && user.role !== role) return <>{fallback}</>;
  if (permission && !can(permission)) return <>{fallback}</>;
  if (permissions && !canAny(...permissions)) return <>{fallback}</>;
  return <>{children}</>;
}
