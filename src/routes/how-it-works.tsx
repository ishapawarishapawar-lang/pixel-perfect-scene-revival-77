import { createFileRoute, Link } from "@tanstack/react-router";
import { HowSteps, RolesGrid, SectionTitle } from "@/components/portal/home-sections";
import { Container, PageHero, PublicLayout } from "@/components/portal/site";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/how-it-works")({
  head: () => seo("How It Works", "How companies, NGOs, training institutes, students and administrators work together on CSR Connected Portal."),
  component: HowItWorks,
});

const JOURNEYS = [
  { title: "Opportunity to project", steps: ["Company registers and its profile is reviewed.", "Company publishes a CSR opportunity; the administrator approves the listing.", "A verified NGO finds the opportunity and submits a proposal.", "Company requests clarification, shortlists or records its decision.", "Agreement and funding happen directly between the partners, outside the portal.", "NGO reports milestones, progress and expenditure; the company reviews them."] },
  { title: "Course to completion", steps: ["Institute lists a course with eligibility, schedule and seats.", "Student finds the course and applies online.", "Student receives a reference number.", "Institute reviews the application and records a status.", "Selected students are enrolled and see their schedule.", "Institute records attendance, assessment and completion."] },
];

function HowItWorks() {
  return (
    <PublicLayout>
      <PageHero eyebrow="How it works" title="One connected journey, five roles" text="The portal links a company's opportunity to an organisation's project, an institute's course and a learner's application, with every status visible to the people involved." />
      <Container className="space-y-16 py-14">
        <HowSteps />
        <div className="grid gap-6 lg:grid-cols-2">
          {JOURNEYS.map((j) => (
            <section key={j.title} className="panel p-6 sm:p-8">
              <h2 className="text-xl font-semibold">{j.title}</h2>
              <ol className="mt-5 space-y-4">
                {j.steps.map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">{i + 1}</span>
                    <p className="text-sm leading-relaxed text-muted-foreground">{s}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <div><SectionTitle eyebrow="Roles" title="Who does what" /><div className="mt-8"><RolesGrid /></div></div>
        <div className="panel flex flex-col items-start gap-5 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-2xl font-semibold">See it in action</h2><p className="mt-1 text-muted-foreground">Walk through the full scenario across all five roles in the guided demo.</p></div>
          <Button asChild size="lg" className="h-12 rounded-full px-7"><Link to="/demo">Start the guided demo</Link></Button>
        </div>
      </Container>
    </PublicLayout>
  );
}
