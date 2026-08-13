"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { hasAnyPermission } from "@/lib/permissions";

interface Props {
  children: React.ReactNode;
  permissions?: string[];
  roles?: string[];
}

export function ProtectedRoute({ children, permissions, roles }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (permissions && !hasAnyPermission(user, permissions)) {
      router.replace("/portfolio");
    }
    if (roles && !roles.includes(user.role)) {
      router.replace("/portfolio");
    }
  }, [user, loading, permissions, roles, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  if (!user) return null;
  if (permissions && !hasAnyPermission(user, permissions)) return null;
  if (roles && !roles.includes(user.role)) return null;

  return <>{children}</>;
}
