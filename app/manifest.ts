import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "F · I · N",
    short_name: "F · I · N",
    description: "Shared expense tracking and splitting",
    start_url: "/spaces",
    display: "standalone",
    background_color: "#eeede7",
    theme_color: "#eeede7",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
