"use client";

/*
 * Keeps an open thread current without websockets: re-fetches the server
 * component every few seconds (and immediately when the tab regains focus)
 * while the tab is visible, so messages from the counterpart appear without
 * a manual reload. The tick is skipped while the composer holds text so
 * typing is never disturbed. Full two-way realtime (SSE/websocket) can
 * replace this later; polling fits the current server-component architecture.
 */
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 4000;

export function ThreadRefresher() {
  const router = useRouter();

  useEffect(() => {
    function refreshIfIdle() {
      if (document.visibilityState !== "visible") return;
      const el = document.activeElement;
      const typing = el instanceof HTMLTextAreaElement && el.value.length > 0;
      if (!typing) router.refresh();
    }
    const timer = setInterval(refreshIfIdle, INTERVAL_MS);
    function onVisible() {
      if (document.visibilityState === "visible") refreshIfIdle();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  return null;
}
