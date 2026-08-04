import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function DataTable({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-x-auto -mx-px", className)}>
      {children}
    </div>
  );
}

export function TableCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <DataTable>{children}</DataTable>
    </Card>
  );
}
