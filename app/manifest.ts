import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Emmanuel Victor — Saga Shares | GoHighLevel, Funnels, CRM & Automation",
    short_name: "Saga Shares",
    description:
      "Connected systems — websites, funnels, GoHighLevel CRM, automation, lead capture, nurturing and conversion — by Emmanuel Victor.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0B0B",
    theme_color: "#0B0B0B",
    icons: [
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
