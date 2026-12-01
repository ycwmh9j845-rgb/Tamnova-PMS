import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TAMNOVA Technologies - Hospitality Hub",
    short_name: "TAMNOVA",
    description: "Smart Hospitality & Guest Services Platform",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#D97706",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
