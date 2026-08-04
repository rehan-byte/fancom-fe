"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function TopBar() {
  const { user, logout } = useAuth();
  const today = new Date().toLocaleDateString("en-CA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <header className="h-14 border-b border-border bg-white flex items-center justify-between px-6 shrink-0 z-10">
      <div className="min-w-0">
        {user ? (
          <>
            <p className="text-base font-semibold text-foreground truncate">
              Welcome {user.name}
            </p>
            <p className="text-xs text-muted-foreground hidden sm:block">{today}</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{today}</p>
        )}
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {user && (
          <>
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium text-foreground">{firstName}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={logout} title="Sign out">
              <LogOut size={16} />
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
