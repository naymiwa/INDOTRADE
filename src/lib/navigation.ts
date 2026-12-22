/*
 * Sidebar navigation per role. Icons are referenced by name because server
 * components cannot pass functions (icon components) to client components.
 */
export type AppNavItem = {
  href: string;
  label: "overview" | "findSuppliers" | "findProducts" | "rfqs" | "saved" | "messages" | "agent" | "profile" | "companyProfile" | "products" | "documents" | "incomingRfqs";
  icon: "home" | "store" | "packageSearch" | "file" | "bookmark" | "message" | "sparkles" | "user" | "building" | "package" | "folder" | "inbox";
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
