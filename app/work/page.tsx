import type { Metadata } from "next";
import WorkIndex from "@/components/work/WorkIndex";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Selected systems by Emmanuel Victor (Saga Shares) — GoHighLevel CRM, funnels, automation, conversational systems and AI lead operations.",
  alternates: { canonical: `${SITE.url}/work` },
};

export default function WorkPage() {
  return <WorkIndex />;
}
