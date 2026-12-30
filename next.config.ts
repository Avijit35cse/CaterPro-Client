import type { NextConfig } from "next";
import {
  DASHBOARD_BASE_PATHS,
  DASHBOARD_OVERVIEW_PATHS,
} from "./src/lib/dashboard-routes";

const DEFAULT_API_PROXY_TARGET = "http://localhost:5000";

const dashboardBaseRedirects = [
  {
    source: DASHBOARD_BASE_PATHS.customer,
    destination: DASHBOARD_OVERVIEW_PATHS.customer,
  },
  {
    source: DASHBOARD_BASE_PATHS.manager,
    destination: DASHBOARD_OVERVIEW_PATHS.manager,
  },
  {
    source: DASHBOARD_BASE_PATHS.admin,
    destination: DASHBOARD_OVERVIEW_PATHS.admin,
  },
].map(({ source, destination }) => ({
  source,
  destination,
  permanent: false,
}));

function resolveApiProxyTarget(): string {
  const value =
    process.env.API_PROXY_TARGET?.trim() || DEFAULT_API_PROXY_TARGET;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("API_PROXY_TARGET must be a valid HTTP(S) origin.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("API_PROXY_TARGET must use HTTP or HTTPS.");
  }
  if (parsed.username || parsed.password) {
    throw new Error("API_PROXY_TARGET must not include credentials.");
  }
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error("API_PROXY_TARGET must contain only the Server origin.");
  }

  return parsed.origin;
}

const apiProxyTarget = resolveApiProxyTarget();

const nextConfig: NextConfig = {
  async redirects() {
    return dashboardBaseRedirects;
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyTarget}/api/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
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

export default nextConfig;