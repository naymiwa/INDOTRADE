import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Cache Components is intentionally left off: almost every page reads the
  // session cookie or live marketplace data, so request-time rendering keeps
  // the data flow simple and easy to reason about.
  experimental: {
    serverActions: {
      // Uploads are capped at 4 MB in validation; Vercel's request limit is 4.5 MB.
      bodySizeLimit: "4.5mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
