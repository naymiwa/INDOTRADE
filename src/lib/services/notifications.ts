import "server-only";
import { db } from "@/lib/db";

/*
 * Header-bell notifications. One row per event; the actor's display name and
 * the target title are stored at creation time so the list needs no joins.
 * Recipients are User ids (buyers and suppliers both have one).
 */

export type NotificationKind =
  | "quote_received"
  | "invite_received"
  | "invite_declined"
  | "quote_shortlisted"
  | "quote_accepted"
  | "quote_declined";

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  actorName: string;
  title: string;
  href: string;
  createdAt: Date;
  read: boolean;
};

const LIST_LIMIT = 20;

/** Best effort: a notification must never break the action that caused it. */
export async function createNotifications(input: {
  recipientIds: string[];
  kind: NotificationKind;
  actorName: string;
  title: string;
  href: string;
}) {
  const recipientIds = [...new Set(input.recipientIds.filter(Boolean))];
  if (recipientIds.length === 0) return;
  try {
    await db.notification.createMany({
      data: recipientIds.map((recipientId) => ({
        recipientId,
        kind: input.kind,
        actorName: input.actorName,
        title: input.title,
        href: input.href,
      })),
    });
  } catch (error) {
    console.error("notification create failed", error);
  }
}

export async function unreadNotificationCount(userId: string) {
  return db.notification.count({ where: { recipientId: userId, readAt: null, archivedAt: null } });
}

export async function listNotifications(userId: string) {
  const [rows, archivedRows, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { recipientId: userId, archivedAt: null },
      orderBy: { createdAt: "desc" },
      take: LIST_LIMIT,
    }),
    db.notification.findMany({
      where: { recipientId: userId, archivedAt: { not: null } },
      orderBy: { createdAt: "desc" },
      take: LIST_LIMIT,
    }),
    unreadNotificationCount(userId),
  ]);

  const toItem = (n: (typeof rows)[number]): NotificationItem => ({
    id: n.id,
    kind: n.kind as NotificationKind,
    actorName: n.actorName,
    title: n.title,
    href: n.href,
    createdAt: n.createdAt,
    read: n.readAt !== null,
  });

  return { inbox: rows.map(toItem), archived: archivedRows.map(toItem), unreadCount };
}

export async function markAllNotificationsRead(userId: string) {
  const { count } = await db.notification.updateMany({
    where: { recipientId: userId, readAt: null, archivedAt: null },
    data: { readAt: new Date() },
  });
  return count;
}

export async function setNotificationRead(id: string, userId: string, read: boolean) {
  const { count } = await db.notification.updateMany({
    where: { id, recipientId: userId },
    data: { readAt: read ? new Date() : null },
  });
  return count === 1;
}

export async function setNotificationArchived(id: string, userId: string, archived: boolean) {
  const { count } = await db.notification.updateMany({
    where: { id, recipientId: userId },
    data: { archivedAt: archived ? new Date() : null, readAt: archived ? new Date() : undefined },
  });
  return count === 1;
}
