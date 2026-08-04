import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/layout/DataTable";
import { StatusBadge } from "@/components/layout/StatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { DashboardData } from "./types";

export function APAgingTable({ ap }: { ap: DashboardData["ap_aging"] }) {
  return (
    <Card className="h-full overflow-hidden flex flex-col">
      <CardHeader className="pb-2 shrink-0">
        <CardTitle className="text-base font-semibold">A/P aging — contractors</CardTitle>
        <p className="text-xs text-muted-foreground">from QBO</p>
      </CardHeader>
      <CardContent className="p-0 flex-1 min-h-0">
        <DataTable>
          <table className="w-full text-sm min-w-[260px]">
            <thead>
              <tr className="text-muted-foreground border-b border-border text-xs">
                <th className="text-left py-2.5 px-4 font-medium">Contractor</th>
                <th className="text-right py-2.5 px-4 font-medium whitespace-nowrap">Owed</th>
                <th className="text-right py-2.5 px-4 font-medium whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {ap.vendors.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-muted-foreground text-sm">
                    No open vendor bills
                  </td>
                </tr>
              ) : (
                ap.vendors.slice(0, 6).map((v) => (
                  <tr key={v.name} className="border-b border-border/60 hover:bg-muted/40">
                    <td className="py-2.5 px-4 text-sm max-w-[140px] truncate">{v.name}</td>
                    <td className="text-right py-2.5 px-4 font-medium text-sm tabular-nums whitespace-nowrap">
                      {formatCurrency(v.amount)}
                    </td>
                    <td className="text-right py-2.5 px-4 whitespace-nowrap">
                      <StatusBadge status={v.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </DataTable>
      </CardContent>
    </Card>
  );
}
