export const SITE = {
  name: "Saga Shares",
  person: "Emmanuel Victor",
  shortName: "Saga",
  title: "Emmanuel Victor — Saga Shares | GoHighLevel, Funnels, CRM & Automation",
  description:
    "Emmanuel Victor (Saga Shares) builds connected digital systems — websites, funnels, GoHighLevel CRM, workflow automation, lead capture, nurturing and conversion — that move people from attention to conversion.",
  url: "https://sagacious.example.com",
  locale: "en_US",
} as const;

export const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Expertise", href: "/#capabilities" },
  { label: "Work", href: "/work" },
  { label: "Process", href: "/#process" },
  { label: "Contact", href: "/contact" },
] as const;

/** Contact channels — real links only when supplied. */
export const CONTACT = {
  email: "",
  linkedin: "",
  github: "",
} as const;
