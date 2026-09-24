import type { Metadata } from "next";
import WorkIndex from "@/components/work/WorkIndex";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Case studies in CRM automation, conversational systems, business insights and AI lead operations by Saga Cious.",
  alternates: { canonical: `${SITE.url}/work` },
};

export default function WorkPage() {
  return <WorkIndex />;
}
