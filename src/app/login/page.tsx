"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { FancomLogo } from "@/components/brand/FancomLogo";
import { Shield, Wifi } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function devLogin() {
    setLoading(true);
    setError("");
    try {
      const data = await api<{ access_token: string }>("/api/v1/auth/dev-login", { method: "POST" });
      await login(data.access_token);
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-[#0f2744] via-[#1e3a5f] to-[#1e40af] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-blue-400 blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-indigo-500 blur-3xl" />
        </div>
        <div className="relative z-10">
          <FancomLogo variant="light" size="lg" showManagerLabel={false} />
        </div>
        <div className="relative z-10 space-y-6 max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Fancom Company Manager
          </h1>
          <p className="text-blue-200/90 text-sm font-medium tracking-wide">
            AI Powered Business-Suite
          </p>
          <p className="text-blue-100 text-lg leading-relaxed">
            Your command center for projects, billing, and business intelligence — built for ICT and security consulting.
          </p>
          <div className="flex flex-col gap-3 pt-4">
            <div className="flex items-center gap-3 text-sm text-blue-100">
              <Shield size={18} className="text-blue-300 shrink-0" />
              <span>Real-time AR, AP, and project financials</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-blue-100">
              <Wifi size={18} className="text-blue-300 shrink-0" />
              <span>Connected to QuickBooks &amp; Microsoft 365</span>
            </div>
          </div>
        </div>
        <p className="relative z-10 text-xs text-blue-300/80">
          &copy; {new Date().getFullYear()} Fancom ICT Consulting &middot; Toronto, Canada
        </p>
      </div>

      {/* Sign-in panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-10 flex justify-center">
            <FancomLogo size="lg" showManagerLabel={false} />
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground">Sign in</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Welcome to <span className="font-semibold text-foreground">Fancom Company Manager</span>
            </p>
          </div>

          <div className="space-y-4">
            <Button
              variant="outline"
              className="w-full h-12 text-sm font-medium"
              disabled
              title="Configure Azure AD in Settings → Integrations"
            >
              <svg className="mr-2 h-4 w-4" viewBox="0 0 21 21" fill="none" aria-hidden>
                <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
              </svg>
              Sign in with Microsoft 365
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Development</span>
              </div>
            </div>

            <Button onClick={devLogin} disabled={loading} className="w-full h-12 text-sm font-medium">
              {loading ? "Signing in..." : "Continue as Bill Weekes"}
            </Button>
          </div>

          {error && (
            <p className="text-destructive text-sm mt-4 text-center">{error}</p>
          )}

          <p className="text-xs text-muted-foreground text-center mt-8 leading-relaxed">
            Production sign-in uses Azure AD SSO with role-based access.
            <br />
            Contact your administrator for account access.
          </p>
        </div>
      </div>
    </div>
  );
}
