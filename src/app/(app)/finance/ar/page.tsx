"use client";

import { Suspense } from "react";
import ARPageContent from "./ARPageContent";
import { Skeleton } from "@/components/ui/skeleton";

export default function ARPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <ARPageContent />
    </Suspense>
  );
}
