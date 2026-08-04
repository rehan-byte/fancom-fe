"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { TrendingUp } from "lucide-react";
import { BUCKET_COLORS } from "./types";
import type { DashboardData } from "./types";

const DISPLAY_BUCKETS = ["0-30", "31-60", "61-90", "91-120"];

export function ARAgingChart({ ar }: { ar: DashboardData["ar_summary"] }) {
  const bucketMap = Object.fromEntries(ar.buckets.map((b) => [b.bucket, b]));
  const maxAmount = Math.max(...ar.buckets.map((b) => b.amount), 1);

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">A/R aging</CardTitle>
        <p className="text-xs text-muted-foreground">goal vs actual — from QBO live</p>
      </CardHeader>
      <CardContent className="min-w-0">
        <div className="space-y-3">
          {DISPLAY_BUCKETS.map((key) => {
            const b = bucketMap[key] ?? {
              bucket: key,
              amount: 0,
              percentage: 0,
              goal_percentage: 0,
              delta_from_goal: 0,
            };
            const barWidth = (b.amount / maxAmount) * 100;
            const goalPos = b.goal_percentage;
            const isOverGoal = b.delta_from_goal > 0;

            return (
              <Link
                key={key}
                href={`/finance/ar?bucket=${encodeURIComponent(key)}`}
                className="block group min-w-0"
              >
                <div className="flex items-baseline justify-between gap-3 text-xs mb-1 min-w-0">
                  <span className="text-muted-foreground font-medium shrink-0">{key} days</span>
                  <span className="font-medium text-right tabular-nums shrink-0 whitespace-nowrap">
                    {formatCurrency(b.amount)}{" "}
                    <span className="text-muted-foreground font-normal">
                      {formatPercent(b.percentage)}
                    </span>
                    {isOverGoal && key === "61-90" && (
                      <TrendingUp size={12} className="inline ml-0.5 text-danger" />
                    )}
                  </span>
                </div>
                <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all"
                    style={{
                      width: `${Math.max(barWidth, b.amount > 0 ? 2 : 0)}%`,
                      backgroundColor: BUCKET_COLORS[key] || "#94a3b8",
                    }}
                  />
                  <div
                    className="absolute inset-y-0 w-px bg-foreground/40"
                    style={{ left: `${goalPos}%` }}
                    title={`Goal: ${b.goal_percentage}%`}
                  />
                </div>
              </Link>
            );
          })}
        </div>
        <div className="mt-4 pt-3 border-t border-border flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="w-px h-3 bg-foreground/40 inline-block" /> goal line
          </span>
          {DISPLAY_BUCKETS.map((key) => {
            const b = bucketMap[key];
            return b ? (
              <span key={key}>
                {key}: {b.goal_percentage}%
              </span>
            ) : null;
          })}
        </div>
      </CardContent>
    </Card>
  );
}
