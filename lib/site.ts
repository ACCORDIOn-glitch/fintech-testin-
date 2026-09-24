export const SITE = {
  name: "Saga Cious",
  shortName: "Saga",
  title: "Saga Cious | CRM & Marketing Automation Specialist",
  description:
    "Saga Cious builds CRM systems, GoHighLevel automations, AI workflows and conversational experiences that help businesses capture, qualify and follow up with leads.",
  url: "https://sagacious.example.com",
  locale: "en_US",
} as const;

export const NAV_LINKS = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Experience", href: "/about#experience" },
  { label: "Capabilities", href: "/#capabilities" },
] as const;

/** Contact channels — real links only when supplied. */
export const CONTACT = {
  email: "",
  linkedin: "",
  github: "",
} as const;
