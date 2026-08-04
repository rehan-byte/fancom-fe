"use client";

import { useEffect, useState } from "react";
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
    <div className="p-8">
        <h1 className="text-2xl font-bold mb-8">Contractor Invoices</h1>
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 border-b border-border">
                <th className="text-left p-4">Contractor</th>
                <th className="text-left p-4">Invoice #</th>
                <th className="text-left p-4">Submitted</th>
                <th className="text-right p-4">Amount</th>
                <th className="text-right p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50">
                  <td className="p-4">{inv.contractor_name}</td>
                  <td className="p-4">{inv.invoice_number}</td>
                  <td className="p-4">{inv.submission_date}</td>
                  <td className="p-4 text-right">{formatCurrency(inv.amount)}</td>
                  <td className="p-4 text-right">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        inv.status === "urgent" || inv.status === "overdue"
                          ? "bg-red-500/20 text-red-400"
                          : inv.status === "paid"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
    </div>
  );
}
