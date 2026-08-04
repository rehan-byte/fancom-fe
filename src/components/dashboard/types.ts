export interface DashboardData {
  ar_summary: {
    total_outstanding: number;
    total_collected_this_month: number;
    net_cash_position: number;
    buckets: Array<{
      bucket: string;
      amount: number;
      percentage: number;
      goal_percentage: number;
      delta_from_goal: number;
      invoice_count: number;
    }>;
  };
  revenue_forecast: {
    months: Array<{ month: string; confirmed: number; projected: number; actual_received?: number }>;
    received_to_date: number;
    outstanding_balance: number;
  };
  ap_aging: {
    total_outstanding: number;
    buckets: Array<{ bucket: string; amount: number }>;
    vendors: Array<{ name: string; amount: number; status: string }>;
  };
  contractor_invoices: Array<{
    id: string;
    contractor_name: string;
    invoice_number: string;
    amount: number;
    status: string;
    submission_date: string;
    project_name?: string | null;
  }>;
  active_projects: Array<{
    id: string;
    client_name: string;
    name: string;
    contract_value: number;
    percent_invoiced: number;
    balance_remaining: number;
    stage: string;
    billing_status: string;
    sharepoint_folder_url: string | null;
    funding_risk_score: number | null;
    next_milestone_name?: string | null;
    next_milestone_date?: string | null;
  }>;
  proposals_summary: {
    total_outstanding_count: number;
    total_outstanding_value: number;
    sent_this_month_count: number;
    sent_this_month_value: number;
    won_this_month_count: number;
    won_this_month_value: number;
    win_rate_percent: number;
  };
  morning_alerts: Array<{ id: string; title: string; message: string; action_type?: string }>;
  cash_health_score: number | null;
  active_client_count: number;
  estimated_monthly_revenue: number;
  hst_payroll_items: Array<{
    item: string;
    amount: number;
    due_label: string;
    status: string;
  }>;
}

export const BUCKET_COLORS: Record<string, string> = {
  "0-30": "#16a34a",
  "31-60": "#d97706",
  "61-90": "#dc2626",
  "91-120": "#9ca3af",
  "120+": "#7f1d1d",
};
