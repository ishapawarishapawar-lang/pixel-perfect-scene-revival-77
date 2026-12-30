import { createFileRoute, Link } from "@tanstack/react-router";
import { FocusAreas, SectionTitle, TrustGrid } from "@/components/portal/home-sections";
import { Container, PageHero, PublicLayout } from "@/components/portal/site";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About Us", "About CSR Connected Portal: a district-level coordination platform for CSR in Jalgaon. The portal does not approve CSR funding or handle funds."),
  component: About,
});

const PRINCIPLES = [
  ["Trust before scale", "Verification status is clear and evidence-based, and never presented as government certification."],
  ["Local-first discovery", "Search by taluka, theme and beneficiary group so district-relevant work is easy to find."],
  ["End-to-end visibility", "Opportunity, proposal, decision, implementation and outcomes stay connected."],
  ["Beneficiary-centred design", "Simple language and mobile-friendly pages for learners with limited digital experience."],
  ["Transparency without fund custody", "Approved and reported figures are recorded; money never moves through the portal."],
  ["Privacy by design", "Only the minimum personal information is collected, and access is restricted by role."],
];

function About() {
  return (
    <PublicLayout>
      <PageHero eyebrow="About us" title="A Jalgaon-first CSR collaboration portal" text="CSR Connected Portal is a digital coordination layer between corporate CSR teams, implementing organisations, training providers and people looking for education and skill-development opportunities." />
      <Container className="space-y-16 py-14">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4 leading-relaxed text-muted-foreground">
            <h2 className="text-2xl font-semibold text-foreground">Why this portal exists</h2>
            <p>Companies need a structured way to discover locally relevant projects and partners. Organisations need a transparent way to present proposals. Learners need a simple way to find genuine programmes and track their applications.</p>
            <p>The portal complements, and does not replace, the National CSR eXchange Portal, statutory filings, a company's own due diligence or independent legal advice.</p>
          </div>
          <div className="panel p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Important disclaimer</h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>The portal does not approve CSR funding and does not process, receive, hold, transfer or disburse funds.</li>
              <li>Each company remains responsible for its own due diligence, CSR Committee and Board processes, agreements, disbursement and statutory reporting.</li>
              <li>A listing, verification status or match does not guarantee funding, selection, legal compliance or impact.</li>
              <li>Organisation and project information is submitted by users and should be independently checked.</li>
              <li>This is an academic prototype using fictional sample data.</li>
            </ul>
          </div>
        </div>
        <div>
          <SectionTitle eyebrow="Our principles" title="What guides the product" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map(([t, d]) => (
              <li key={t} className="panel p-6"><h3 className="text-base font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p></li>
            ))}
          </ul>
        </div>
        <div><SectionTitle eyebrow="Focus areas" title="Where we start" /><div className="mt-8"><FocusAreas /></div></div>
      </Container>
      <section className="bg-primary py-16"><Container><h2 className="mb-8 text-3xl font-semibold text-primary-foreground">Trust and safeguards</h2><TrustGrid /></Container></section>
      <Container className="pt-14">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 rounded-full px-7"><Link to="/register">Join the Portal</Link></Button>
          <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7"><Link to="/contact">Contact us</Link></Button>
        </div>
      </Container>
    </PublicLayout>
  );
}
