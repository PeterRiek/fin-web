import type { NextConfig } from "next";

// Next.js dev mode blocks cross-origin requests to /_next/* by default (a
// CSRF/DNS-rebinding protection), which silently breaks hydration when the
// app is opened from another device on the LAN instead of localhost. Add
// that device's origin here (comma-separated in ALLOWED_DEV_ORIGINS) —
// otherwise the page loads its HTML shell but never finishes hydrating,
// which looks like a stuck loading spinner / blank page.
const allowedDevOrigins = process.env.ALLOWED_DEV_ORIGINS?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  output: "standalone",
  ...(allowedDevOrigins?.length ? { allowedDevOrigins } : {}),
};

export default nextConfig;
