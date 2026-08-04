"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { DashboardData } from "./types";

function shortMonth(label: string) {
  return label.split(" ")[0]?.slice(0, 3) ?? label;
}

export function RevenueForecastChart({ forecast }: { forecast: DashboardData["revenue_forecast"] }) {
  const maxTotal = Math.max(
    ...forecast.months.map((m) => m.confirmed + m.projected),
    1
  );

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Revenue forecast</CardTitle>
        <p className="text-xs text-muted-foreground">confirmed vs projected</p>
      </CardHeader>
      <CardContent className="min-w-0">
        <div className="flex items-end gap-2 sm:gap-3 h-[180px] mb-2 min-w-0">
          {forecast.months.map((m) => {
            const total = m.confirmed + m.projected;
            const height = (total / maxTotal) * 100;
            const confirmedPct = total > 0 ? (m.confirmed / total) * 100 : 0;

            return (
              <div key={m.month} className="flex-1 min-w-0 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[10px] text-muted-foreground font-medium tabular-nums truncate max-w-full text-center">
                  {total > 0 ? formatCurrency(total) : "—"}
                </span>
                <div
                  className="w-full rounded-t-md overflow-hidden flex flex-col justify-end"
                  style={{ height: `${Math.max(height, total > 0 ? 8 : 0)}%` }}
                >
                  {m.projected > 0 && (
                    <div
                      className="w-full bg-teal-300"
                      style={{ flex: `${100 - confirmedPct} 0 0` }}
                    />
                  )}
                  {m.confirmed > 0 && (
                    <div
                      className="w-full bg-blue-600"
                      style={{ flex: `${confirmedPct} 0 0` }}
                    />
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground">{shortMonth(m.month)}</span>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block" /> Confirmed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-teal-300 inline-block" /> Projected
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
