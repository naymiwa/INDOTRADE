/*
 * Sidebar navigation per role. Icons are referenced by name because server
 * components cannot pass functions (icon components) to client components.
 */
export type Role = "BUYER" | "SUPPLIER" | "ADMIN";

/** Where each role lands after signing in, and where a wrong-role visit is sent. */
export function dashboardPathFor(role: Role) {
  return role === "BUYER" ? "/buyer/dashboard" : role === "SUPPLIER" ? "/supplier/dashboard" : "/admin/dashboard";
}

export type AppNavItem = {
  href: string;
  label: "overview" | "findSuppliers" | "findProducts" | "rfqs" | "saved" | "messages" | "agent" | "profile" | "companyProfile" | "products" | "documents" | "incomingRfqs" | "reviewQueue";
  icon: "home" | "store" | "packageSearch" | "file" | "bookmark" | "message" | "sparkles" | "user" | "building" | "package" | "folder" | "inbox" | "shield";
  exact?: boolean;
  /** Labeled sidebar section; items must stay ordered by group. */
  group: "general" | "directory" | "catalog" | "account";
};

export const BUYER_NAV: AppNavItem[] = [
  { href: "/buyer/dashboard", label: "overview", icon: "home", exact: true, group: "general" },
  { href: "/buyer/agent", label: "agent", icon: "sparkles", group: "general" },
  { href: "/buyer/rfqs", label: "rfqs", icon: "file", group: "general" },
  { href: "/buyer/messages", label: "messages", icon: "message", group: "general" },
  { href: "/buyer/saved", label: "saved", icon: "bookmark", group: "general" },
  { href: "/suppliers", label: "findSuppliers", icon: "store", group: "directory" },
  { href: "/products", label: "findProducts", icon: "packageSearch", group: "directory" },
  { href: "/buyer/profile", label: "profile", icon: "user", group: "account" },
];

export const SUPPLIER_NAV: AppNavItem[] = [
  { href: "/supplier/dashboard", label: "overview", icon: "home", exact: true, group: "general" },
  { href: "/supplier/rfqs", label: "incomingRfqs", icon: "inbox", group: "general" },
  { href: "/supplier/messages", label: "messages", icon: "message", group: "general" },
  { href: "/supplier/products", label: "products", icon: "package", group: "catalog" },
  { href: "/supplier/documents", label: "documents", icon: "folder", group: "catalog" },
  { href: "/supplier/profile", label: "companyProfile", icon: "building", group: "account" },
];

export const ADMIN_NAV: AppNavItem[] = [
  { href: "/admin/dashboard", label: "overview", icon: "home", exact: true, group: "general" },
  { href: "/admin/documents", label: "reviewQueue", icon: "shield", group: "general" },
  { href: "/suppliers", label: "findSuppliers", icon: "store", group: "directory" },
];
