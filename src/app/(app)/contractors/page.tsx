"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { TableCard } from "@/components/layout/DataTable";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

export default function ContractorsPage() {
  const [invoices, setInvoices] = useState<
    Array<{
      id: string;
      contractor_name: string;
      invoice_number: string;
      amount: number;
      status: string;
      submission_date: string;
    }>
  >([]);

  useEffect(() => {
    api<typeof invoices>("/api/v1/dashboard/contractors?filter=all").then(setInvoices).catch(console.error);
  }, []);

  return (
    <div>
      <PageHeader title="Contractor Invoices" description="Employee and subcontractor payables" />

      <TableCard>
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="text-muted-foreground border-b border-border bg-muted/40">
              <th className="text-left p-4 font-medium">Contractor</th>
              <th className="text-left p-4 font-medium">Invoice #</th>
              <th className="text-left p-4 font-medium">Submitted</th>
              <th className="text-right p-4 font-medium">Amount</th>
              <th className="text-right p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  No contractor invoices found.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4">{inv.contractor_name}</td>
                  <td className="p-4">{inv.invoice_number}</td>
                  <td className="p-4 whitespace-nowrap">{inv.submission_date}</td>
                  <td className="p-4 text-right tabular-nums whitespace-nowrap">
                    {formatCurrency(inv.amount)}
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <StatusBadge status={inv.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableCard>
    </div>
  );
}
