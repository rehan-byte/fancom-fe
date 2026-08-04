"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, API_URL } from "@/lib/api";

export default function IntegrationsPage() {
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  async function connectQBO() {
    const res = await api<{ authorization_url: string }>("/api/v1/integrations/quickbooks/authorize");
    window.location.href = res.authorization_url;
  }

  async function syncQBO() {
    setSyncing(true);
    try {
      const res = await api<{ customers: number; invoices: number; bills: number }>(
        "/api/v1/integrations/quickbooks/sync",
        { method: "POST" }
      );
      setSyncResult(`Synced: ${res.customers} customers, ${res.invoices} invoices, ${res.bills} bills`);
    } catch (e) {
      setSyncResult(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Integrations" description="Connect external systems and sync data" />

      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold mb-2">QuickBooks Online</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Connect QBO for live AR/AP sync, invoice creation, and payment recording.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={connectQBO}>Connect QuickBooks</Button>
              <Button onClick={syncQBO} disabled={syncing} variant="outline">
                {syncing ? "Syncing..." : "Sync Now"}
              </Button>
            </div>
            {syncResult && <p className="text-sm text-muted-foreground mt-3">{syncResult}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold mb-2">Microsoft 365 / SharePoint</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Azure AD SSO and Blue Folder auto-creation. Configure AZURE_* env vars.
            </p>
            <p className="text-xs text-muted-foreground break-all">
              Redirect URI: {API_URL}/api/v1/auth/azure
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold mb-2">Data Migration</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Import historical Excel data from AR Reports and project tracking sheets.
            </p>
            <code className="text-xs bg-muted p-3 rounded block overflow-x-auto">
              python scripts/migrate_excel_data.py /path/to/excel/files
            </code>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
