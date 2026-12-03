import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Archanges Hôtel Minova",
    short_name: "Archanges",
    description:
      "Hôtel de luxe au bord du lac Kivu — Minova, Sud-Kivu, RDC.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4efe6",
    theme_color: "#0d1117",
    icons: [
      { src: "/logo-archanges.png", sizes: "any", type: "image/png" },
    ],
  };
}
