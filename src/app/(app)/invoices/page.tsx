"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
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
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-8">Invoices</h1>
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 border-b border-border">
                <th className="text-left p-4">Invoice #</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Due</th>
                <th className="text-right p-4">Total</th>
                <th className="text-right p-4">Balance</th>
                <th className="text-right p-4">Aging</th>
                <th className="text-right p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50">
                  <td className="p-4">{inv.invoice_number}</td>
                  <td className="p-4">{inv.invoice_date}</td>
                  <td className="p-4">{inv.due_date || "—"}</td>
                  <td className="p-4 text-right">{formatCurrency(inv.total_amount)}</td>
                  <td className="p-4 text-right">{formatCurrency(inv.balance_remaining)}</td>
                  <td className="p-4 text-right text-slate-400">{inv.aging_bucket || "—"}</td>
                  <td className="p-4 text-right capitalize">{inv.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ProtectedRoute>
  );
}
