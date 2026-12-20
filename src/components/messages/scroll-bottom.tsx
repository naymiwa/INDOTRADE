"use client";

import { useEffect, useRef } from "react";
import { markThreadRead } from "@/actions/messages";

/**
 * Keeps the newest message in view and marks the thread as read once it is
 * actually on screen (the server action also refreshes the unread badges).
 */
export function ScrollToBottom({ count, conversationId, hasUnread }: { count: number; conversationId: string; hasUnread: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "end" });
  }, [count]);
  useEffect(() => {
    if (hasUnread) void markThreadRead(conversationId);
  }, [conversationId, hasUnread, count]);
  return <div ref={ref} />;
}
