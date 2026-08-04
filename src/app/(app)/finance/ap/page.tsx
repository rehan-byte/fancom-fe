"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { StatCard } from "@/components/layout/StatCard";
import { Card, CardContent } from "@/components/ui/card";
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
      <div>
        <PageHeader
          title="Accounts Payable"
          description="Contractor and vendor payables aging"
        />

        {data && (
          <>
            <div className="mb-6 max-w-xs">
              <StatCard label="Total Outstanding" value={formatCurrency(data.total_outstanding)} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
              {data.buckets.map((b) => (
                <Card key={b.bucket}>
                  <CardContent className="p-4 text-center">
                    <p className="text-xs text-muted-foreground">{b.bucket} days</p>
                    <p className="text-lg font-semibold mt-1 tabular-nums">{formatCurrency(b.amount)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <TableCard>
              <table className="w-full text-sm min-w-[320px]">
                <thead>
                  <tr className="text-muted-foreground border-b border-border bg-muted/40">
                    <th className="text-left p-4 font-medium">Vendor</th>
                    <th className="text-right p-4 font-medium">Outstanding</th>
                  </tr>
                </thead>
                <tbody>
                  {data.vendors.map((v) => (
                    <tr key={v.name} className="border-b border-border/50">
                      <td className="p-4">{v.name}</td>
                      <td className="p-4 text-right tabular-nums whitespace-nowrap">
                        {formatCurrency(v.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableCard>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
