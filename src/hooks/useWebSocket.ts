"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";

export function useDashboardWebSocket(onEvent: (data: unknown) => void) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // WebSocket requires a direct backend URL (not available via Vercel HTTP rewrites).
    if (!API_URL) return;

    const wsUrl = API_URL.replace(/^http/, "ws") + "/ws/dashboard";
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (e) => {
      try {
        onEvent(JSON.parse(e.data));
      } catch {
        /* ignore */
      }
    };

    const ping = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" }));
    }, 30000);

    return () => {
      clearInterval(ping);
      ws.close();
    };
  }, [onEvent]);

  return connected;
}
