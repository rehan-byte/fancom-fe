import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export function MorningAlerts({
  alerts,
}: {
  alerts: Array<{ id: string; title: string; message: string }>;
}) {
  if (alerts.length === 0) return null;

  return (
    <section className="mb-6">
      <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
        <AlertTriangle size={16} className="text-warning" />
        Actions for today
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {alerts.slice(0, 3).map((alert) => (
          <Card key={alert.id} className="border-amber-200 bg-amber-50/50">
            <CardContent className="p-4">
              <p className="font-medium text-sm text-foreground">{alert.title}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.message}</p>
              <Button variant="outline" size="sm" className="mt-3 bg-white">
                Review
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
