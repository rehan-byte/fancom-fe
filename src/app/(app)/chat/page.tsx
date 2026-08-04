"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Send } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [threadId, setThreadId] = useState<string | null>(null);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);
    setLoading(true);
    try {
      const res = await api<{ thread_id: string; response: string }>("/api/v1/agents/chat", {
        method: "POST",
        body: JSON.stringify({ message: userMsg, thread_id: threadId }),
      });
      setThreadId(res.thread_id);
      setMessages((m) => [...m, { role: "assistant", content: res.response }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: e instanceof Error ? e.message : "Error" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [
    "What's our total AR outstanding?",
    "Which projects are most at risk?",
    "Show me overdue contractor invoices",
    "What's our cash health score?",
  ];

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Dashboard Copilot"
        description="Ask questions about your business in plain English"
      />

      <Card className="mb-4">
        <CardContent className="p-4 overflow-y-auto space-y-4 min-h-[400px] max-h-[60vh]">
          {messages.length === 0 && (
            <div className="space-y-2">
              <p className="text-muted-foreground text-sm">Try asking:</p>
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="block text-sm text-primary hover:underline text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2 text-sm ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && <p className="text-muted-foreground text-sm">Thinking...</p>}
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about AR, projects, cash flow..."
          className="flex-1 min-w-0 border border-border rounded-lg px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        <Button onClick={send} disabled={loading} className="shrink-0 h-11 w-11 px-0">
          <Send size={18} />
        </Button>
      </div>
    </div>
  );
}
