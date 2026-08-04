"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";

interface AgentAction {
  id: string;
  agent_name: string;
  action_type: string;
  status: string;
  title: string;
  description: string | null;
  payload_json: string | null;
  created_at: string;
}

export default function AgentsInboxPage() {
  const [actions, setActions] = useState<AgentAction[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  function load() {
    api<AgentAction[]>("/api/v1/agents/inbox").then(setActions).catch(console.error);
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(id: string, approved: boolean) {
    setLoading(id);
    try {
      await api(`/api/v1/agents/actions/${id}/approve`, {
        method: "POST",
        body: JSON.stringify({ approved }),
      });
      load();
    } finally {
      setLoading(null);
    }
  }

  async function runDigest() {
    await api("/api/v1/agents/run-digest", { method: "POST" });
    load();
  }

  return (
    <div>
      <PageHeader
        title="AI Approval Inbox"
        description="Human-in-the-loop review for agent actions"
      >
        <Button onClick={runDigest}>Run Morning Digest</Button>
      </PageHeader>

      {actions.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No pending actions. Agents will queue QBO writes and emails here for approval.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {actions.map((action) => (
            <Card key={action.id}>
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full">
                        {action.agent_name}
                      </span>
                      <span className="text-xs text-muted-foreground">{action.action_type}</span>
                    </div>
                    <h3 className="font-medium">{action.title}</h3>
                    {action.description && (
                      <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                    )}
                    {action.payload_json && (
                      <pre className="text-xs bg-muted rounded p-3 mt-3 overflow-auto max-h-32">
                        {JSON.stringify(JSON.parse(action.payload_json), null, 2)}
                      </pre>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      onClick={() => approve(action.id, true)}
                      disabled={loading === action.id}
                      size="sm"
                    >
                      Approve
                    </Button>
                    <Button
                      onClick={() => approve(action.id, false)}
                      disabled={loading === action.id}
                      size="sm"
                      variant="outline"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
