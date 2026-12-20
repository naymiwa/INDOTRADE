/*
 * Sidebar navigation per role. Icons are referenced by name because server
 * components cannot pass functions (icon components) to client components.
 */
export type AppNavItem = {
  href: string;
  label: "overview" | "findSuppliers" | "rfqs" | "saved" | "messages" | "agent" | "profile" | "companyProfile" | "products" | "documents" | "incomingRfqs";
  icon: "home" | "search" | "file" | "bookmark" | "message" | "sparkles" | "user" | "building" | "package" | "folder" | "inbox";
  exact?: boolean;
};

export const BUYER_NAV: AppNavItem[] = [
  { href: "/buyer/dashboard", label: "overview", icon: "home", exact: true },
  { href: "/suppliers", label: "findSuppliers", icon: "search" },
  { href: "/buyer/profile", label: "profile", icon: "user" },
];

export const SUPPLIER_NAV: AppNavItem[] = [
  { href: "/supplier/dashboard", label: "overview", icon: "home", exact: true },
  { href: "/supplier/products", label: "products", icon: "package" },
  { href: "/supplier/documents", label: "documents", icon: "folder" },
  { href: "/supplier/profile", label: "companyProfile", icon: "building" },
];
