import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Every route in this app is a client-rendered shell with no server-fetched
// data, so Next would otherwise prerender it as long-lived static HTML
// (`s-maxage=31536000`). Self-hosted behind a caching reverse proxy with no
// purge-on-deploy step, that HTML can outlive the content-hashed JS chunks
// it references — a stale cached page 404s on its own chunks and never
// hydrates. Forcing dynamic rendering keeps the HTML always-fresh so it only
// ever points at chunks that still exist.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "F · I · N",
  description: "Shared expense tracking and splitting",
  appleWebApp: {
    title: "F · I · N",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eeede7" },
    { media: "(prefers-color-scheme: dark)", color: "#181711" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="flex h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
