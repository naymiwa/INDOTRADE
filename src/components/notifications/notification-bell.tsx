import { getSessionUser } from "@/lib/auth/session";
import { unreadNotificationCount } from "@/lib/services/notifications";
import { NotificationBellMenu } from "./notifications-menu";

/** Server-rendered bell with the live unread count; hidden for guests. */
export async function NotificationBell() {
  const user = await getSessionUser();
  if (!user) return null;
  const unread = await unreadNotificationCount(user.id);
  return <NotificationBellMenu initialUnread={unread} />;
}
