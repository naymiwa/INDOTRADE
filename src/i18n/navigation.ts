import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware wrappers: <Link href="/suppliers"> renders /en/suppliers or /id/suppliers.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
