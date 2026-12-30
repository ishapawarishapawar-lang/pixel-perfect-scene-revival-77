import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, PlayCircle } from "lucide-react";
import { CourseCard, OpportunityCard } from "@/components/portal/cards";
import { FocusAreas, HeroPreview, HowSteps, ImpactStats, RolesGrid, SectionTitle, TrustGrid } from "@/components/portal/home-sections";
import { Container, PublicLayout } from "@/components/portal/site";
import { Button } from "@/components/ui/button";
import { seatsLeft } from "@/lib/course-actions";
import { publicCourses, publicOpps } from "@/lib/selectors";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => seo("Connecting CSR Opportunities with Communities", "Discover local CSR opportunities and training courses, and track projects transparently across Jalgaon district."),
  component: Home,
});

function Home() {
  const db = useDb();
  const opps = publicOpps(db).filter((o) => o.status === "Open").slice(0, 3);
  const courses = publicCourses(db).slice(0, 3);
  const stats = [
    { label: "Open CSR opportunities", value: String(publicOpps(db).filter((o) => o.status === "Open").length) },
    { label: "Registered organisations", value: String(db.users.filter((u) => u.role !== "student" && u.role !== "admin").length) },
    { label: "Training courses listed", value: String(publicCourses(db).length) },
    { label: "Course applications", value: String(db.applications.length) },
  ];
  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-teal" /> Jalgaon district, Maharashtra
            </p>
            <h1 className="mt-5 text-[40px] font-semibold leading-[1.08] text-foreground sm:text-6xl">
              Connecting CSR Opportunities with Communities.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Discover local opportunities, empower organisations and create meaningful educational and skill-development impact across Jalgaon.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-[15px]">
                <Link to="/opportunities">Explore Opportunities <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7 text-[15px]">
                <Link to="/courses">Discover Courses</Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="h-12 rounded-full px-7 text-[15px]">
                <Link to="/register">Join the Portal</Link>
              </Button>
            </div>
            <Link to="/demo" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
              <PlayCircle className="size-4" /> Take the guided demo across all five roles
            </Link>
          </div>
          <HeroPreview />
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionTitle eyebrow="About the portal" title="One place for CSR in Jalgaon"
            text="CSR Connected Portal brings companies, implementing organisations, training institutes and learners onto a single, transparent platform focused on education and skill development." />
          <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>Companies describe what they want to support. Organisations respond with structured proposals. Institutes open courses and learners apply. Every step is recorded so partners can see what was promised, what was reported and what was reviewed.</p>
            <Button asChild variant="link" className="h-auto p-0 text-brand"><Link to="/about">Read more about the portal <ArrowRight /></Link></Button>
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle eyebrow="How it works" title="From opportunity to outcome in four steps" />
            <Button asChild variant="outline" className="rounded-full"><Link to="/how-it-works">See the full journey</Link></Button>
          </div>
          <div className="mt-10"><HowSteps /></div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionTitle eyebrow="Who it is for" title="Our five stakeholder roles" text="Each role has its own dashboard, tools and notifications." />
          <div className="mt-10"><RolesGrid /></div>
        </Container>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <SectionTitle eyebrow="Focus areas" title="Education and skills, first" />
          <div className="mt-10"><FocusAreas /></div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle eyebrow="Featured" title="CSR opportunities open now" />
            <Button asChild variant="outline" className="rounded-full"><Link to="/opportunities">View all opportunities</Link></Button>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {opps.map((o) => <OpportunityCard key={o.id} o={o} />)}
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle eyebrow="Featured" title="Training courses for learners" />
            <Button asChild variant="outline" className="rounded-full"><Link to="/courses">View all courses</Link></Button>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => <CourseCard key={c.id} c={c} seatsLeft={seatsLeft(db, c.id)} />)}
          </div>
        </Container>
      </section>

      <ImpactStats stats={stats} />

      <section className="bg-primary py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-teal">Trust and transparency</p>
            <h2 className="mt-2 text-3xl font-semibold text-primary-foreground sm:text-4xl">Clear about what the portal is, and is not</h2>
          </div>
          <div className="mt-10"><TrustGrid /></div>
        </Container>
      </section>

      <section className="pt-16 sm:pt-20">
        <Container>
          <div className="panel flex flex-col items-start gap-6 p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-semibold text-foreground">Ready to take part?</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">Register your company, organisation or institute, or sign up as a learner to apply for courses.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full px-7"><Link to="/register">Join the Portal</Link></Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7"><Link to="/login">Login</Link></Button>
            </div>
          </div>
        </Container>
      </section>
    </PublicLayout>
  );
}
