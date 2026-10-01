export type ExperienceItem = {
  period: string;
  title: string;
  detail: string;
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "2021 — 2022",
    title: "Business & Administrative Support",
    detail: "CRM organization · Research · Client support",
  },
  {
    period: "2022 — 2023",
    title: "Virtual Assistance & Operations",
    detail: "Lead management · Content · Administrative systems",
  },
  {
    period: "2023 — 2024",
    title: "CRM & Business Development",
    detail: "Lead generation · CRM workflows · Pipeline management",
  },
  {
    period: "2024 — 2025",
    title: "Automation Systems",
    detail: "GoHighLevel · Funnels · Workflows · Integrations",
  },
  {
    period: "2025 — Present",
    title: "CRM & Marketing Automation Specialist",
    detail: "GoHighLevel · ManyChat · n8n · AI workflows",
  },
];

export type Capability = {
  number: string;
  title: string;
  description: string;
  tools: string[];
};

export const CAPABILITIES: Capability[] = [
  {
    number: "01",
    title: "CRM Systems",
    description: "GoHighLevel setup, pipelines, lead organization and lifecycle management.",
    tools: ["GoHighLevel", "Pipelines", "Lifecycle stages"],
  },
  {
    number: "02",
    title: "Marketing Automation",
    description: "Lead capture, follow-up sequences, appointment workflows and nurturing.",
    tools: ["Workflows", "Sequences", "Calendars"],
  },
  {
    number: "03",
    title: "Conversational Automation",
    description: "ManyChat flows, DM automation and conversational lead qualification.",
    tools: ["ManyChat", "Instagram", "Chat flows"],
  },
  {
    number: "04",
    title: "AI Workflows",
    description: "n8n workflows, AI-assisted processes, webhooks and application integrations.",
    tools: ["n8n", "Webhooks", "APIs"],
  },
  {
    number: "05",
    title: "Funnels & Landing Pages",
    description: "Conversion-focused landing pages, forms and customer journeys.",
    tools: ["Funnels", "Forms", "Journeys"],
  },
  {
    number: "06",
    title: "Lead Operations",
    description: "Systems designed to make sure prospects don't disappear after submitting an inquiry.",
    tools: ["Routing", "Follow-up", "Hygiene"],
  },
];

export type Skill = {
  name: string;
  description: string;
};

export const SKILLS: Skill[] = [
  {
    name: "GoHighLevel",
    description: "CRM architecture, pipelines, workflows, forms, calendars and lead management.",
  },
  {
    name: "ManyChat",
    description: "Conversational automation, Instagram messaging and lead qualification.",
  },
  {
    name: "n8n",
    description: "Workflow orchestration, API integrations, webhooks and AI-assisted automation.",
  },
  {
    name: "CRM",
    description: "Lifecycle design, pipeline hygiene and records the team actually trusts.",
  },
  {
    name: "AI Workflows",
    description: "AI triage, enrichment and drafting placed at real decision points.",
  },
  {
    name: "Lead Generation",
    description: "Capture strategy across websites, social, forms, ads and messaging.",
  },
  {
    name: "Funnels",
    description: "Landing pages and journeys built around one conversion job.",
  },
  {
    name: "Webhooks",
    description: "Real-time data movement between apps without polling or copy-paste.",
  },
  {
    name: "Automation",
    description: "Follow-up, routing and nurturing that runs without manual work.",
  },
  {
    name: "Business Development",
    description: "Systems thinking applied to pipeline growth and client acquisition.",
  },
];

export type TeachingStrength = {
  title: string;
  description: string;
};

export const TEACHING_STRENGTHS: TeachingStrength[] = [
  {
    title: "Complex made simple",
    description:
      "Breaking difficult concepts into plain language students at any level can follow — the same clarity I bring to client systems.",
  },
  {
    title: "Rooms that stay engaged",
    description:
      "Managing large classrooms while keeping participation active, not policed. Attention is earned through structure.",
  },
  {
    title: "Struggle-spotting",
    description:
      "Reading where students get stuck and adapting the approach on the spot — diagnosis before prescription.",
  },
  {
    title: "Progress, tracked",
    description:
      "Lessons, exercises and assessments designed end to end, with feedback that tells a student exactly what to do next.",
  },
];

export const TEACHING_TRANSFERABLE: string[] = [
  "Communication",
  "Leadership",
  "Client communication",
  "Organization",
  "Time management",
  "Research",
  "Problem-solving",
  "Documentation",
  "Training & onboarding",
  "Presentation",
  "Content development",
  "Workflow design",
];

export type Testimonial = {
  quote: string;
  attribution: string;
  /** True when this is an illustrative placeholder, not a verified client quote. */
  illustrative: boolean;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Saga understood the operational problem before jumping into the automation. The final workflow gave us a much clearer way to manage incoming leads.",
    attribution: "Marketing Agency Client",
    illustrative: true,
  },
  {
    quote:
      "Before, every inquiry depended on someone remembering to reply. Now the system replies, qualifies and books — we just show up to the calls.",
    attribution: "Service Business Client",
    illustrative: true,
  },
  {
    quote:
      "The difference wasn't the tools, it was the thinking. Every stage of the journey had a reason, and the follow-up finally happens on its own.",
    attribution: "Consulting Client",
    illustrative: true,
  },
];
