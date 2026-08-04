"use client";

import { useEffect, useState } from "react";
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
    <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold">AI Approval Inbox</h1>
            <p className="text-slate-400 text-sm">Human-in-the-loop review for agent actions</p>
          </div>
          <button
            onClick={runDigest}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Run Morning Digest
          </button>
        </div>

        {actions.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8 text-center text-slate-400">
            No pending actions. Agents will queue QBO writes and emails here for approval.
          </div>
        ) : (
          <div className="space-y-4">
            {actions.map((action) => (
              <div key={action.id} className="bg-card border border-border rounded-xl p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded">
                        {action.agent_name}
                      </span>
                      <span className="text-xs text-slate-400">{action.action_type}</span>
                    </div>
                    <h3 className="font-medium">{action.title}</h3>
                    {action.description && (
                      <p className="text-sm text-slate-400 mt-1">{action.description}</p>
                    )}
                    {action.payload_json && (
                      <pre className="text-xs bg-slate-900 rounded p-3 mt-3 overflow-auto max-h-32">
                        {JSON.stringify(JSON.parse(action.payload_json), null, 2)}
                      </pre>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => approve(action.id, true)}
                      disabled={loading === action.id}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => approve(action.id, false)}
                      disabled={loading === action.id}
                      className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
