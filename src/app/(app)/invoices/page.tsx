"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { api } from "@/lib/api";
import { Permission } from "@/lib/permissions";
import { formatCurrency } from "@/lib/utils";

interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  amount: number;
  total_amount: number;
  balance_remaining: number;
  status: string;
  aging_bucket: string | null;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    api<Invoice[]>("/api/v1/finance/invoices").then(setInvoices).catch(console.error);
  }, []);

  return (
    <ProtectedRoute permissions={[Permission.FINANCE_READ]}>
      <div>
        <PageHeader title="Invoices" description="Client invoices and aging status" />

        <TableCard>
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border bg-muted/40">
                <th className="text-left p-4 font-medium">Invoice #</th>
                <th className="text-left p-4 font-medium">Date</th>
                <th className="text-left p-4 font-medium">Due</th>
                <th className="text-right p-4 font-medium">Total</th>
                <th className="text-right p-4 font-medium">Balance</th>
                <th className="text-right p-4 font-medium">Aging</th>
                <th className="text-right p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No invoices found.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-4 font-medium">{inv.invoice_number}</td>
                    <td className="p-4 whitespace-nowrap">{inv.invoice_date}</td>
                    <td className="p-4 whitespace-nowrap">{inv.due_date || "—"}</td>
                    <td className="p-4 text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(inv.total_amount)}
                    </td>
                    <td className="p-4 text-right tabular-nums whitespace-nowrap">
                      {formatCurrency(inv.balance_remaining)}
                    </td>
                    <td className="p-4 text-right">
                      {inv.aging_bucket ? <StatusBadge status={inv.aging_bucket} /> : "—"}
                    </td>
                    <td className="p-4 text-right">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableCard>
      </div>
    </ProtectedRoute>
  );
}
