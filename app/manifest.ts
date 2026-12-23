import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Atlas Finance Demo",
    short_name: "Atlas",
    description: "A simulated personal finance workspace. No real money is handled.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F6F4",
    theme_color: "#F4F6F4",
  };
}
