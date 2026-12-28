import { Link } from "@tanstack/react-router";
import {
  BadgeCheck, BookOpen, Briefcase, Building2, CheckCircle2, Eye, FileSearch, GraduationCap, HandHeart, Laptop,
  Landmark, Lock, MonitorSmartphone, Scale, Search, Send, ShieldCheck, UserRound, type LucideIcon,
} from "lucide-react";
import { DemoTag } from "./ui";
import { Container } from "./site";

export function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold text-teal-ink">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold text-foreground sm:text-4xl">{title}</h2>
      {text ? <p className="mt-3 text-base leading-relaxed text-muted-foreground">{text}</p> : null}
    </div>
  );
}

export const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Send, title: "Companies publish opportunities", text: "CSR donors describe the need, location, indicative budget and eligibility for a programme." },
  { icon: FileSearch, title: "Organisations propose projects", text: "Verified NGOs discover matching opportunities and submit structured project proposals." },
  { icon: GraduationCap, title: "Institutes open courses", text: "Training institutes list free and subsidised courses; learners apply and track their status." },
  { icon: Eye, title: "Everyone tracks progress", text: "Milestones, progress reports and reported figures are visible to the partners in one workspace." },
];

export function HowSteps() {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((s, i) => (
        <li key={s.title} className="panel p-6">
          <div className="flex items-center justify-between">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand"><s.icon className="size-5" /></span>
            <span className="text-sm font-semibold tabular-nums text-muted-foreground">0{i + 1}</span>
          </div>
          <h3 className="mt-5 text-base font-semibold text-foreground">{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export const ROLE_CARDS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Building2, title: "Company / CSR Donor", text: "Publish opportunities, compare proposals and follow project progress." },
  { icon: HandHeart, title: "NGO / Implementing Agency", text: "Find matching opportunities, submit proposals and report progress." },
  { icon: Landmark, title: "Training Institute", text: "List courses, review applications and record attendance and completion." },
  { icon: UserRound, title: "Student / Beneficiary", text: "Discover courses, apply online and track every application." },
  { icon: ShieldCheck, title: "Portal Administrator", text: "Review organisations, moderate listings and keep records transparent." },
];

export function RolesGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {ROLE_CARDS.map((r) => (
        <li key={r.title} className="panel p-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><r.icon className="size-5" /></span>
          <h3 className="mt-4 text-[15px] font-semibold text-foreground">{r.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
        </li>
      ))}
    </ul>
  );
}

const FOCUS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BookOpen, title: "Education", text: "Classroom support, learning centres and school partnerships." },
  { icon: MonitorSmartphone, title: "Digital Literacy", text: "First steps with computers, smartphones and safe internet use." },
  { icon: Laptop, title: "IT Skills", text: "Office tools, accounting software, web and programming basics." },
  { icon: Briefcase, title: "Employability", text: "Communication, interview practice and job-readiness training." },
];

export function FocusAreas() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FOCUS.map((f) => (
        <li key={f.title}>
          <Link to="/opportunities" search={{ theme: f.title }}
            className="panel group flex h-full flex-col p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-teal-soft text-teal-ink"><f.icon className="size-5" /></span>
            <h3 className="mt-5 text-base font-semibold text-foreground">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            <span className="mt-4 text-sm font-medium text-brand group-hover:underline">See opportunities</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const TRUST: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Scale, title: "Coordination only", text: "The portal never processes, receives, holds, transfers or disburses CSR funds. Figures are recorded as reported by the partners." },
  { icon: BadgeCheck, title: "Honest verification", text: "Verification is an internal document review by the portal team. It is not a government certification." },
  { icon: Lock, title: "Privacy by design", text: "Student details are visible only to the institute they apply to and to the administrator. No Aadhaar or biometric data is collected." },
  { icon: Search, title: "No guarantees implied", text: "A listing or shortlisting does not guarantee funding, selection or admission. Decisions rest with the partners." },
];

export function TrustGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {TRUST.map((t) => (
        <li key={t.title} className="flex gap-4 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/10 text-primary-foreground"><t.icon className="size-5" /></span>
          <div>
            <h3 className="text-[15px] font-semibold text-primary-foreground">{t.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-primary-foreground/75">{t.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ImpactStats({ stats }: { stats: { label: string; value: string }[] }) {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-center gap-3">
          <SectionTitle eyebrow="Impact at a glance" title="Progress across the district" />
          <DemoTag>Demo data – not real figures</DemoTag>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="panel p-6">
              <dd className="text-4xl font-semibold tabular-nums text-primary">{s.value}</dd>
              <dt className="mt-2 text-sm text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
      <div className="panel fade-up p-5 shadow-lift">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">Digital Literacy</span>
          <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success-ink">Open</span>
        </div>
        <p className="mt-3 text-lg font-semibold text-foreground">Computer Literacy Programme for Rural Youth</p>
        <p className="mt-1 text-sm text-muted-foreground">Girna Valley Industries Ltd · Jalgaon</p>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[["₹6–9 lakh", "Indicative budget"], ["9 months", "Duration"], ["3", "Proposals"]].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-muted px-2 py-3">
              <p className="text-sm font-semibold text-foreground">{v}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="panel fade-up ml-auto mt-4 w-[88%] p-5 [animation-delay:120ms]">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Application JAL-APP-2026-10421</p>
        <ul className="mt-3 space-y-2.5">
          {["Submitted", "Under Review", "Selected"].map((s) => (
            <li key={s} className="flex items-center gap-2.5 text-sm text-foreground">
              <CheckCircle2 className="size-4 text-success" />{s}
            </li>
          ))}
        </ul>
      </div>
      <div className="panel fade-up -mt-10 w-[58%] p-4 [animation-delay:240ms]">
        <p className="text-xs text-muted-foreground">Milestones completed</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">3 of 5</p>
        <div className="mt-2 h-1.5 rounded-full bg-muted"><div className="h-full w-3/5 rounded-full bg-teal" /></div>
      </div>
    </div>
  );
}
