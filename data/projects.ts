export type Project = {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  industry: string;
  role: string;
  tools: string[];
  tags: Array<"CRM" | "Automation" | "AI" | "Conversational" | "Lead Generation">;
  statement: string;
  description: string;
  problem: string;
  objective: string;
  approach: string[];
  system: string[];
  solution: string[];
  outcome: string;
  takeaways: string[];
  /** Path under /public. Crafted placeholder until client supplies final art. */
  image: string;
  imageAlt: string;
  /** Frame ratio for the visual. Square art must not be cropped by wide frames. */
  ratio?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "real-estate-automation",
    number: "01",
    title: "Real Estate Lead Automation System",
    shortTitle: "Real Estate Automation",
    industry: "Real Estate",
    role: "CRM & Automation Specialist",
    tools: ["GoHighLevel", "Conversation AI", "Workflows", "Calendar"],
    tags: ["CRM", "Automation", "Lead Generation"],
    statement:
      "One CRM that captures every inquiry, qualifies buyers and sellers, and books viewings without chasing.",
    description:
      "A centralized GoHighLevel system for a real-estate business receiving inquiries from portals, ads, and referrals.",
    problem:
      "Real estate leads were entering through different channels without a consistent qualification and follow-up process. Hot inquiries cooled down waiting for a callback, and nobody could say which lead was at what stage.",
    objective:
      "Give every inquiry the same structured journey — captured, qualified, followed up, and booked — regardless of which channel it came from.",
    approach: [
      "Mapped every entry point: portals, paid ads, website forms, referrals.",
      "Defined buyer vs. seller qualification questions with the client.",
      "Designed the pipeline around viewing readiness, not generic stages.",
    ],
    system: [
      "Lead Source",
      "CRM",
      "Qualification",
      "Automation",
      "Conversation",
      "Calendar",
      "Pipeline",
      "Follow-up",
    ],
    solution: [
      "Captures incoming leads from every channel into one CRM.",
      "Qualifies buyers and sellers with automated conversation flows.",
      "Follows up automatically across SMS and email.",
      "Routes qualified prospects to the right agent.",
      "Lets prospects book viewings directly into the team calendar.",
      "Updates pipeline stages automatically as leads progress.",
    ],
    outcome:
      "A structured lead journey that reduces manual lead handling and creates a consistent follow-up process — no inquiry waits on a callback anymore.",
    takeaways: [
      "Qualification questions must match how agents actually sell.",
      "Speed-to-lead is a system property, not a staffing property.",
      "Pipelines should mirror the buying journey, not the org chart.",
    ],
    image: "/images/project-real-estate.svg",
    imageAlt:
      "Diagram of the real-estate lead system: sources feeding a CRM pipeline with qualification, follow-up and calendar booking stages",
    ratio: "aspect-[3/2]",
  },
  {
    slug: "creator-dm-automation",
    number: "02",
    title: "Creator DM Automation",
    shortTitle: "Creator DM System",
    industry: "Content / Creator Economy",
    role: "ManyChat Automation Specialist",
    tools: ["ManyChat", "Instagram", "CRM", "Automated Sequences"],
    tags: ["Conversational", "Automation", "Lead Generation"],
    statement:
      "Turns comment sections and DMs into qualified opportunities on autopilot.",
    description:
      "A conversational automation system for creators receiving high volumes of comments and DMs.",
    problem:
      "Creators were receiving high volumes of comments and DMs but had no consistent way to turn conversations into qualified opportunities. Interested followers slipped away unanswered.",
    objective:
      "Convert audience engagement into structured conversations that qualify interest and route it somewhere useful.",
    approach: [
      "Audited comment and DM patterns to find repeatable intent signals.",
      "Designed keyword triggers that feel conversational, not robotic.",
      "Built escalation paths so hot conversations reach a human fast.",
    ],
    system: ["Comment", "DM", "Qualification", "Resource", "Follow-up", "CTA"],
    solution: [
      "Comment triggers open compliant Instagram DM conversations.",
      "Conversational flows qualify interest and intent.",
      "The right resource goes out based on answers given.",
      "Automated follow-up sequences keep the conversation alive.",
      "Clear CTAs route qualified followers to offers or calls.",
    ],
    outcome:
      "A repeatable system for turning audience engagement into structured conversations — every comment becomes a tracked opportunity instead of noise.",
    takeaways: [
      "Automation should start conversations, not replace them.",
      "Qualification inside chat beats qualification on a form.",
      "Compliance with platform rules is part of the design.",
    ],
    image: "/images/project-creator-dm.svg",
    imageAlt:
      "Diagram of the creator DM system: Instagram comment triggering a DM flow through qualification to resource delivery and follow-up",
    ratio: "aspect-[3/2]",
  },
  {
    slug: "business-automation",
    number: "03",
    title: "Business Automation & Insights",
    shortTitle: "Automation & Insights",
    industry: "Business Intelligence / Operations",
    role: "Automation Specialist",
    tools: ["CRM", "Data", "Workflow Automation"],
    tags: ["Automation", "CRM"],
    statement:
      "Transforms scattered business activity into organized information and actionable insight.",
    description:
      "A connected automation concept that turns day-to-day operations into a clear operational picture.",
    problem:
      "Business activity generated valuable information, but information was fragmented across operational processes. Nobody had a single view of what was actually happening.",
    objective:
      "Connect operational inputs into organized records and surface the patterns that matter for decisions.",
    approach: [
      "Inventoried where operational information currently lives.",
      "Defined what 'organized' means for each record type.",
      "Designed flows that structure data at the point of capture.",
    ],
    system: ["Activity", "Capture", "CRM", "Structure", "Insights", "Action"],
    solution: [
      "Operational activity is captured into structured CRM records.",
      "Workflows organize information as it arrives, not after the fact.",
      "Dashboards surface activity patterns for review.",
      "Follow-up actions trigger from insight thresholds.",
    ],
    outcome:
      "A clearer operational view of business activity and a stronger foundation for automated decision-making.",
    takeaways: [
      "Bad data in means bad automation out — structure comes first.",
      "Insights must trigger actions or they are decoration.",
      "Start with the decisions, work backward to the data.",
    ],
    image: "/images/sag-business-insights.svg",
    imageAlt:
      "SAG Solutions artwork: turn your business data into valuable insights, with dashboard charts and pipeline stages",
    ratio: "aspect-square",
  },
  {
    slug: "ai-lead-operations",
    number: "04",
    title: "AI Lead Operations System",
    shortTitle: "AI Lead Operations",
    industry: "Marketing Agency",
    role: "Automation & CRM Specialist",
    tools: ["n8n", "GoHighLevel", "AI", "Webhooks", "CRM"],
    tags: ["AI", "Automation", "CRM", "Lead Generation"],
    statement:
      "An agency lead pipeline where AI does the triage and the team does the closing.",
    description:
      "Connected CRM and automation workflows that remove manual data movement between applications.",
    problem:
      "The agency was manually moving information between applications and following up with leads. Copy-paste operations ate hours and introduced errors into client records.",
    objective:
      "Connect the stack so lead information flows, enriches, and triggers follow-up without manual handling.",
    approach: [
      "Mapped every app in the lead path and its data contract.",
      "Identified which decisions genuinely need AI versus simple rules.",
      "Designed failure alerts so no lead ever dies silently in a workflow.",
    ],
    system: ["Lead Source", "Webhooks", "n8n", "AI Processing", "CRM", "Notification", "Follow-up"],
    solution: [
      "Receives lead information from every source via webhooks.",
      "Processes incoming data through n8n orchestration.",
      "Triggers AI-assisted actions: enrichment, scoring, drafting.",
      "Updates CRM records automatically with results.",
      "Notifies the team only when human attention is needed.",
      "Starts the appropriate follow-up sequence per lead profile.",
    ],
    outcome:
      "A more connected lead-management workflow with fewer repetitive manual tasks — the team touches leads that matter instead of moving data.",
    takeaways: [
      "AI belongs at decision points, not everywhere.",
      "Every automated flow needs an observable failure path.",
      "Webhooks beat polling for lead responsiveness.",
    ],
    image: "/images/sag-scale-automation.svg",
    imageAlt:
      "SAG Solutions artwork: scale your business with automation, a growth arrow flowing through capture, qualify, nurture and booked stages",
    ratio: "aspect-square",
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): { prev: Project; next: Project } {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  return { prev, next };
}
