import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { DashboardData } from "./types";

export function HSTPayrollTracker({ items }: { items: DashboardData["hst_payroll_items"] }) {
  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-semibold">HST &amp; payroll tracker</CardTitle>
        </div>
        <span className="text-xs text-muted-foreground">auto from QBO</span>
      </CardHeader>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-muted-foreground border-b border-border text-xs">
              <th className="text-left py-2 px-4 font-medium">Item</th>
              <th className="text-right py-2 px-4 font-medium">Amount</th>
              <th className="text-right py-2 px-4 font-medium">Due</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-6 text-center text-muted-foreground text-sm">
                  No HST or payroll items
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.item} className="border-b border-border/60">
                  <td className="py-2.5 px-4 text-sm">{item.item}</td>
                  <td className="text-right py-2.5 px-4 font-medium text-sm">{formatCurrency(item.amount)}</td>
                  <td className="text-right py-2.5 px-4">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
