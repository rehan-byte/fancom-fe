"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/layout/StatCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function ARPageContent() {
  const searchParams = useSearchParams();
  const bucketFilter = searchParams.get("bucket");
  const [ar, setAr] = useState<{
    total_outstanding: number;
    buckets: Array<{ bucket: string; amount: number; invoice_count: number }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<typeof ar>("/api/v1/dashboard/ar")
      .then(setAr)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const buckets = ar?.buckets.filter((b) => !bucketFilter || b.bucket === bucketFilter) ?? [];

  return (
    <div>
      <PageHeader
        title="Accounts Receivable"
        description={bucketFilter ? `Showing ${bucketFilter} day bucket` : "Outstanding client invoices by aging bucket"}
      />

      {ar && (
        <>
          <div className="mb-6">
            <StatCard label="Total Outstanding" value={formatCurrency(ar.total_outstanding)} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {buckets.map((b) => (
              <Link key={b.bucket} href={`/finance/ar?bucket=${encodeURIComponent(b.bucket)}`}>
                <Card className={`hover:border-primary/40 transition-colors ${bucketFilter === b.bucket ? "border-primary ring-1 ring-primary/20" : ""}`}>
                  <CardContent className="p-5 text-center">
                    <p className="text-xs text-muted-foreground font-medium">{b.bucket} days</p>
                    <p className="text-xl font-semibold mt-2">{formatCurrency(b.amount)}</p>
                    <p className="text-xs text-muted-foreground mt-1">{b.invoice_count} invoices</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          {bucketFilter && (
            <Link href="/finance/ar" className="text-sm text-primary hover:underline mt-4 inline-block">
              ← Show all buckets
            </Link>
          )}
        </>
      )}
    </div>
  );
}
