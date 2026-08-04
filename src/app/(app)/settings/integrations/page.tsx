"use client";

import { useState } from "react";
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
    <div className="p-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-8">Integrations</h1>

        <section className="bg-card border border-border rounded-xl p-6 mb-6">
          <h2 className="font-semibold mb-2">QuickBooks Online</h2>
          <p className="text-sm text-slate-400 mb-4">
            Connect QBO for live AR/AP sync, invoice creation, and payment recording.
          </p>
          <div className="flex gap-3">
            <button
              onClick={connectQBO}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              Connect QuickBooks
            </button>
            <button
              onClick={syncQBO}
              disabled={syncing}
              className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
            >
              {syncing ? "Syncing..." : "Sync Now"}
            </button>
          </div>
          {syncResult && <p className="text-sm text-slate-400 mt-3">{syncResult}</p>}
        </section>

        <section className="bg-card border border-border rounded-xl p-6 mb-6">
          <h2 className="font-semibold mb-2">Microsoft 365 / SharePoint</h2>
          <p className="text-sm text-slate-400 mb-4">
            Azure AD SSO and Blue Folder auto-creation. Configure AZURE_* env vars.
          </p>
          <p className="text-xs text-slate-500">Redirect URI: {API_URL}/api/v1/auth/azure</p>
        </section>

        <section className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold mb-2">Data Migration</h2>
          <p className="text-sm text-slate-400 mb-4">
            Import historical Excel data from AR Reports and project tracking sheets.
          </p>
          <code className="text-xs bg-slate-900 p-3 rounded block">
            # Run in company-manager-api repo:
            python scripts/migrate_excel_data.py /path/to/excel/files
          </code>
        </section>
    </div>
  );
}
