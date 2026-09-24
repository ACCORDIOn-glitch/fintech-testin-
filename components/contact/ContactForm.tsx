"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<"name" | "email" | "company" | "goal" | "details", string>>;

const inputClass = (invalid: boolean) =>
  cn(
    "w-full border bg-void px-4 py-3.5 text-[15px] text-ink placeholder:text-faint/70 transition-colors",
    invalid
      ? "border-red-400"
      : "border-line hover:border-muted focus:border-accent"
  );

/**
 * Contact form — frontend complete with validation and accessible errors.
 *
 * TODO (backend integration): point handleSubmit at a real endpoint
 * (e.g. a Next.js Route Handler posting to Resend/Formspree/Getform).
 * No secrets here: keep API keys server-side only.
 */
export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "ready">("idle");
  const [values, setValues] = useState({ name: "", email: "", company: "", goal: "", details: "" });

  function validate(v: typeof values): Errors {
    const e: Errors = {};
    if (v.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
      e.email = "Please enter a valid email address.";
    if (v.goal.trim().length < 3) e.goal = "Tell me briefly what you want to automate.";
    if (v.details.trim().length < 20)
      e.details = "Give me a little more context (at least 20 characters).";
    return e;
  }

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e = validate(values);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      // Move focus to first invalid field
      const first = (Object.keys(e) as Array<keyof Errors>)[0];
      document.getElementById(`field-${first}`)?.focus();
      setStatus("idle");
      return;
    }
    // TODO: POST to /api/contact once an email provider is configured.
    setStatus("ready");
  }

  function field(id: keyof Errors | "company", label: string, node: React.ReactNode, hint?: string) {
    const err = (errors as Errors)[id as keyof Errors];
    return (
      <div>
        <label htmlFor={`field-${id}`} className="label mb-2 block text-muted">
          {label}
          {id !== "company" && (
            <span aria-hidden="true" className="text-accent"> *</span>
          )}
        </label>
        {node}
        {hint && !err && <p className="mt-1.5 text-xs text-faint">{hint}</p>}
        {err && (
          <p role="alert" className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-red-300">
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-red-400" />
            {err}
          </p>
        )}
      </div>
    );
  }

  if (status === "ready") {
    return (
      <div className="border border-accent/50 bg-surface p-8" role="status">
        <p className="font-display text-2xl font-bold uppercase tracking-tight text-ink">
          Inquiry ready to send.
        </p>
        <p className="mt-3 leading-relaxed text-muted">
          Thanks, {values.name.split(" ")[0] || "there"}. Email delivery isn&rsquo;t connected
          yet — this form currently prepares your inquiry on this device. To finish the loop,
          email the details directly until the backend integration lands.
        </p>
        <p className="label mt-5 text-faint">Integration point: POST /api/contact (TODO)</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" aria-label="Project inquiry form">
      <div className="grid gap-6 sm:grid-cols-2">
        {field(
          "name",
          "Name",
          <input
            id="field-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "field-name-error" : undefined}
            className={inputClass(!!errors.name)}
          />
        )}
        {field(
          "email",
          "Email",
          <input
            id="field-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            aria-invalid={!!errors.email}
            className={inputClass(!!errors.email)}
          />
        )}
      </div>

      {field(
        "company",
        "Business / Company",
        <input
          id="field-company"
          name="company"
          type="text"
          autoComplete="organization"
          placeholder="Company or brand (optional)"
          value={values.company}
          onChange={(e) => setValues({ ...values, company: e.target.value })}
          className={inputClass(false)}
        />
      )}

      {field(
        "goal",
        "What are you trying to automate?",
        <input
          id="field-goal"
          name="goal"
          type="text"
          placeholder="e.g. Follow up with every website inquiry in under a minute"
          value={values.goal}
          onChange={(e) => setValues({ ...values, goal: e.target.value })}
          aria-invalid={!!errors.goal}
          className={inputClass(!!errors.goal)}
        />
      )}

      {field(
        "details",
        "Tell me about the project",
        <textarea
          id="field-details"
          name="details"
          rows={6}
          placeholder="What's happening today, where does the process break down, and what would you like to happen instead?"
          value={values.details}
          onChange={(e) => setValues({ ...values, details: e.target.value })}
          aria-invalid={!!errors.details}
          className={cn(inputClass(!!errors.details), "resize-y")}
        />,
        "A few sentences is plenty — specifics beat length."
      )}

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 bg-accent px-8 py-4 text-sm font-semibold text-void transition-colors hover:bg-ink sm:w-auto"
      >
        Send inquiry <ArrowUpRight size={16} aria-hidden="true" />
      </button>
    </form>
  );
}
