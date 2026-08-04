"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { DashboardData } from "./types";

const CHART_HEIGHT = 140;

function shortMonth(label: string) {
  return label.split(" ")[0]?.slice(0, 3) ?? label;
}

function toNum(value: number | string): number {
  const n = typeof value === "string" ? parseFloat(value) : value;
  return Number.isFinite(n) ? n : 0;
}

export function RevenueForecastChart({ forecast }: { forecast: DashboardData["revenue_forecast"] }) {
  const months = forecast.months.map((m) => ({
    ...m,
    confirmed: toNum(m.confirmed),
    projected: toNum(m.projected),
  }));

  const maxTotal = Math.max(...months.map((m) => m.confirmed + m.projected), 1);

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Revenue forecast</CardTitle>
        <p className="text-xs text-muted-foreground">confirmed vs projected</p>
      </CardHeader>
      <CardContent className="min-w-0">
        <div className="flex items-end gap-2 sm:gap-3 mb-2 min-w-0" style={{ height: CHART_HEIGHT + 40 }}>
          {months.map((m) => {
            const total = m.confirmed + m.projected;
            const barHeight = total > 0 ? Math.max((total / maxTotal) * CHART_HEIGHT, 6) : 0;
            const confirmedHeight = total > 0 ? (m.confirmed / total) * barHeight : 0;
            const projectedHeight = barHeight - confirmedHeight;

            return (
              <div
                key={m.month}
                className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1"
                style={{ height: CHART_HEIGHT + 40 }}
              >
                <span className="text-[10px] text-muted-foreground font-medium tabular-nums truncate max-w-full text-center leading-tight">
                  {total > 0 ? formatCurrency(total) : "—"}
                </span>
                <div
                  className="w-full max-w-[48px] mx-auto rounded-t-md overflow-hidden flex flex-col justify-end shrink-0"
                  style={{ height: barHeight }}
                >
                  {projectedHeight > 0 && (
                    <div className="w-full bg-teal-300" style={{ height: projectedHeight }} />
                  )}
                  {confirmedHeight > 0 && (
                    <div className="w-full bg-blue-600" style={{ height: confirmedHeight }} />
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground shrink-0">{shortMonth(m.month)}</span>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 text-[11px] text-muted-foreground pt-1">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block shrink-0" /> Confirmed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-teal-300 inline-block shrink-0" /> Projected
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
