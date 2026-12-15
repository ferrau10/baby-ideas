import type { MetadataRoute } from "next";

// Makes the app installable: a name, an icon and "open like an app, with no browser bars".
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Baby ideas",
    short_name: "Baby ideas",
    description: "One simple play idea for right now, using things you already have at home.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fffbeb",
    theme_color: "#fffbeb",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
