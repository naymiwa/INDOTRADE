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
};

export const BUYER_NAV: AppNavItem[] = [
  { href: "/buyer/dashboard", label: "overview", icon: "home", exact: true },
  { href: "/buyer/agent", label: "agent", icon: "sparkles" },
  { href: "/buyer/rfqs", label: "rfqs", icon: "file" },
  { href: "/buyer/messages", label: "messages", icon: "message" },
  { href: "/buyer/saved", label: "saved", icon: "bookmark" },
  { href: "/suppliers", label: "findSuppliers", icon: "store" },
  { href: "/products", label: "findProducts", icon: "packageSearch" },
  { href: "/buyer/profile", label: "profile", icon: "user" },
];

export const SUPPLIER_NAV: AppNavItem[] = [
  { href: "/supplier/dashboard", label: "overview", icon: "home", exact: true },
  { href: "/supplier/rfqs", label: "incomingRfqs", icon: "inbox" },
  { href: "/supplier/messages", label: "messages", icon: "message" },
  { href: "/supplier/products", label: "products", icon: "package" },
  { href: "/supplier/documents", label: "documents", icon: "folder" },
  { href: "/supplier/profile", label: "companyProfile", icon: "building" },
];

export const ADMIN_NAV: AppNavItem[] = [
  { href: "/admin/dashboard", label: "overview", icon: "home", exact: true },
  { href: "/admin/documents", label: "reviewQueue", icon: "shield" },
  { href: "/suppliers", label: "findSuppliers", icon: "store" },
];
