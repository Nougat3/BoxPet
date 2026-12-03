import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MiniBox World",
    short_name: "MiniBox",
    description: "Robottikylä ja oppimisseikkailu 6–9-vuotiaille",
    start_url: "/",
    display: "fullscreen",
    orientation: "any",
    background_color: "#FFF6E8",
    theme_color: "#BDE6FF",
    lang: "fi",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
