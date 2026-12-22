"use client";

/*
 * Keeps the inbox and an open thread current without websockets: re-fetches the
 * server components every few seconds (and immediately when the tab regains
 * focus) while the tab is visible, so new messages, previews and unread badges
 * appear without a manual reload. A refresh keeps client state, so a draft in
 * the composer, its focus and its caret are left alone. Full two-way realtime
 * (SSE/websocket) can replace this later; polling fits the current
 * server-component architecture.
 */
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 4000;

export function MessagesRefresher() {
  const router = useRouter();

  useEffect(() => {
    function refreshIfVisible() {
      if (document.visibilityState === "visible") router.refresh();
    }
    const timer = setInterval(refreshIfVisible, INTERVAL_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [router]);

  return null;
}
