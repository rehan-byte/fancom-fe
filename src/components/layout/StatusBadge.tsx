import { Badge } from "@/components/ui/badge";

const statusMap: Record<string, "success" | "warning" | "danger" | "default" | "info"> = {
  active: "success",
  paid: "success",
  complete: "info",
  needs_billing: "warning",
  pending: "warning",
  overdue: "danger",
  urgent: "danger",
  on_hold: "default",
  draft: "default",
  sent: "info",
  won: "success",
  lost: "danger",
  filed: "success",
  "due soon": "warning",
  "0-30": "success",
  "31-60": "warning",
  "61-90": "warning",
  "91-120": "default",
  "120+": "danger",
};

function formatStatus(status: string) {
  const lower = status.toLowerCase();
  if (lower === "urgent") return "URGENT";
  if (/^\d/.test(status)) return `${status}d`;
  return status.replace(/_/g, " ");
}

export function StatusBadge({ status }: { status: string }) {
  const variant = statusMap[status.toLowerCase()] || "default";
  return <Badge variant={variant}>{formatStatus(status)}</Badge>;
}
