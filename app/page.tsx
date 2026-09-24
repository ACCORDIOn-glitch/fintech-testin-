import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import IntroSection from "@/components/home/IntroSection";
import FollowTheLead from "@/components/home/FollowTheLead";
import SelectedWork from "@/components/home/SelectedWork";
import Capabilities from "@/components/home/Capabilities";
import AboutPreview from "@/components/home/AboutPreview";
import ExperienceTimeline from "@/components/home/ExperienceTimeline";
import Testimonials from "@/components/home/Testimonials";
import ContactCTA from "@/components/home/ContactCTA";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <IntroSection />
      <FollowTheLead />
      <SelectedWork />
      <Capabilities />
      <AboutPreview />
      <ExperienceTimeline />
      <Testimonials />
      <ContactCTA />
    </>
  );
}
