import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PyQuest — Aprende IA y Python desde 0",
    short_name: "PyQuest",
    description:
      "Aprende Inteligencia Artificial desde 0 (sin código) o Python desde 0 con simuladores interactivos y encargos reales en tu navegador.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8fc",
    theme_color: "#6746d8",
    lang: "es",
    icons: [
      {
        src: "/icon",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
