import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Building2, CalendarDays, Clock, IndianRupee, MapPin, Tag, Users } from "lucide-react";
import { Container, PublicLayout } from "@/components/portal/site";
import { Badge, EmptyState, KV, Notice, StatusBadge } from "@/components/portal/ui";
import { Button } from "@/components/ui/button";
import { fmtDate, inrShort } from "@/lib/format";
import { isPublicOpp } from "@/lib/selectors";
import { seo } from "@/lib/seo";
import { useCurrentUser, useDb } from "@/lib/store";

export const Route = createFileRoute("/opportunities/$id")({
  head: () => seo("Opportunity Details", "Full details, eligibility and how to respond to this CSR opportunity."),
  component: OpportunityDetails,
});

function OpportunityDetails() {
  const { id } = Route.useParams();
  const db = useDb();
  const user = useCurrentUser();
  const o = db.opportunities.find((x) => x.id === id);
  const visible = o && (isPublicOpp(o) || user?.id === o.companyId || user?.role === "admin");

  if (!o || !visible) {
    return (
      <PublicLayout>
        <Container className="py-20">
          <EmptyState title={db.hydrated ? "Opportunity not found" : "Loading opportunity…"}
            text={db.hydrated ? "It may have been removed or is not public yet." : "Please wait a moment."}
            action={<Button asChild className="rounded-full"><Link to="/opportunities">Back to opportunities</Link></Button>} />
        </Container>
      </PublicLayout>
    );
  }
  const proposals = db.proposals.filter((p) => p.opportunityId === o.id && p.status !== "Draft").length;
  const facts = [
    { icon: Building2, label: "Company", value: o.companyName },
    { icon: MapPin, label: "Location", value: `${o.location}, ${o.taluka} taluka` },
    { icon: Tag, label: "CSR theme", value: o.theme },
    { icon: Users, label: "Beneficiary group", value: o.beneficiaryGroup },
    { icon: IndianRupee, label: "Indicative budget range", value: `${inrShort(o.budgetMin)} – ${inrShort(o.budgetMax)}` },
    { icon: Clock, label: "Duration", value: o.duration },
    { icon: CalendarDays, label: "Application deadline", value: fmtDate(o.deadline) },
  ];
  return (
    <PublicLayout>
      <Container className="py-10">
        <Link to="/opportunities" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> All opportunities
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap gap-2"><Badge tone="brand">{o.theme}</Badge><StatusBadge status={o.status} />
                {o.moderation === "Pending Review" ? <Badge tone="warning">Awaiting portal review</Badge> : null}</div>
              <h1 className="mt-3 text-3xl font-semibold text-foreground sm:text-4xl">{o.title}</h1>
              <p className="mt-2 text-base text-muted-foreground">Published by {o.companyName} on {fmtDate(o.created)}</p>
            </div>
            <section className="panel p-6">
              <h2 className="text-lg font-semibold">About this opportunity</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{o.description}</p>
            </section>
            <section className="panel p-6">
              <h2 className="text-lg font-semibold">Eligibility criteria</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{o.eligibility}</p>
            </section>
            <Notice tone="neutral">The budget shown is indicative. Publishing or responding to an opportunity does not guarantee funding or selection. The portal does not handle any funds.</Notice>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="panel p-6">
              <dl className="space-y-4">
                {facts.map((f) => (
                  <div key={f.label} className="flex gap-3">
                    <f.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <KV label={f.label}>{f.value}</KV>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-sm text-muted-foreground">{proposals} {proposals === 1 ? "proposal" : "proposals"} received so far</p>
              <div className="mt-5 space-y-2">
                {o.status !== "Open" ? (
                  <Notice tone="warning">This opportunity is closed to new proposals.</Notice>
                ) : user?.role === "ngo" ? (
                  <Button asChild className="h-11 w-full rounded-full">
                    <Link to="/dashboard/$role" params={{ role: "ngo" }} search={{ view: "create-proposal", id: o.id }}>Create Project Proposal</Link>
                  </Button>
                ) : user ? (
                  <Notice tone="neutral">Only NGOs and implementing agencies can submit proposals. You are signed in as a different role.</Notice>
                ) : (
                  <>
                    <Button asChild className="h-11 w-full rounded-full"><Link to="/login">Login to submit a proposal</Link></Button>
                    <Button asChild variant="outline" className="h-11 w-full rounded-full">
                      <Link to="/register/$role" params={{ role: "ngo" }}>Register as an NGO</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </PublicLayout>
  );
}
