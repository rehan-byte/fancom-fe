"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { formatCurrency } from "@/lib/utils";

export default function APPage() {
  const [data, setData] = useState<{
    total_outstanding: number;
    buckets: Array<{ bucket: string; amount: number; invoice_count: number }>;
    vendors: Array<{ name: string; amount: number }>;
  } | null>(null);

  useEffect(() => {
    api<typeof data>("/api/v1/finance/ap").then(setData).catch(console.error);
  }, []);

  return (
    <ProtectedRoute permissions={[Permission.FINANCE_AP_READ]}>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-2">Accounts Payable</h1>
        <p className="text-slate-400 text-sm mb-8">Contractor and vendor payables aging</p>
        {data && (
          <>
            <p className="text-3xl font-bold mb-8">{formatCurrency(data.total_outstanding)}</p>
            <div className="grid grid-cols-5 gap-4 mb-8">
              {data.buckets.map((b) => (
                <div key={b.bucket} className="bg-card border border-border rounded-xl p-4 text-center">
                  <p className="text-xs text-slate-400">{b.bucket} days</p>
                  <p className="text-lg font-bold mt-1">{formatCurrency(b.amount)}</p>
                </div>
              ))}
            </div>
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-400 border-b border-border">
                    <th className="text-left p-4">Vendor</th>
                    <th className="text-right p-4">Outstanding</th>
                  </tr>
                </thead>
                <tbody>
                  {data.vendors.map((v) => (
                    <tr key={v.name} className="border-b border-border/50">
                      <td className="p-4">{v.name}</td>
                      <td className="p-4 text-right">{formatCurrency(v.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
