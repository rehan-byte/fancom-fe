"use client";

import { useState } from "react";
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
    <div className="flex flex-col p-8 max-w-3xl">
        <h1 className="text-2xl font-bold mb-2">Dashboard Copilot</h1>
        <p className="text-slate-400 text-sm mb-6">Ask questions about your business in plain English</p>

        <div className="flex-1 bg-card border border-border rounded-xl p-4 overflow-y-auto mb-4 space-y-4 min-h-[400px]">
          {messages.length === 0 && (
            <div className="space-y-2">
              <p className="text-slate-400 text-sm">Try asking:</p>
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="block text-sm text-blue-400 hover:underline text-left"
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
                className={`max-w-[80%] rounded-xl px-4 py-2 text-sm ${
                  m.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-800 text-slate-200"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && <p className="text-slate-400 text-sm">Thinking...</p>}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask about AR, projects, cash flow..."
            className="flex-1 bg-slate-800 border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={send}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
    </div>
  );
}
