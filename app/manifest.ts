import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saga Cious — CRM & Marketing Automation Specialist",
    short_name: "Saga Cious",
    description:
      "CRM systems, GoHighLevel automations, AI workflows and conversational experiences that capture, qualify and follow up with leads.",
    start_url: "/",
    display: "standalone",
    background_color: "#060D14",
    theme_color: "#060D14",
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
