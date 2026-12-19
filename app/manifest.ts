import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_CONFIG.name,
    short_name: "Utility Tools",
    description: SITE_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f4c81",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "All Tools",
        short_name: "Tools",
        description: "Browse and search all 144 free utility tools",
        url: "/tools",
      },
      {
        name: "Categories",
        short_name: "Categories",
        description: "Browse tools by subject area",
        url: "/categories",
      },
      {
        name: "My Account",
        short_name: "Account",
        description: "Manage synced favourites, notes, and backups",
        url: "/account",
      },
    ],
  };
}
