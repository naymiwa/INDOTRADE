"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/guards";
import {
  listNotifications,
  markAllNotificationsRead,
  setNotificationArchived,
  setNotificationRead,
} from "@/lib/services/notifications";

/** Loaded when the bell dropdown opens. */
export async function getNotifications() {
  const user = await requireUser();
  return listNotifications(user.id);
}

export async function markAllNotificationsReadAction() {
  const user = await requireUser();
  await markAllNotificationsRead(user.id);
  revalidatePath("/", "layout");
}

export async function markNotificationReadAction(id: string) {
  const user = await requireUser();
  await setNotificationRead(id, user.id, true);
  revalidatePath("/", "layout");
}

export async function setNotificationArchivedAction(id: string, archived: boolean) {
  const user = await requireUser();
  await setNotificationArchived(id, user.id, archived);
  revalidatePath("/", "layout");
}
