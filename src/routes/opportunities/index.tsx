import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { OpportunityCard } from "@/components/portal/cards";
import { FilterSelect } from "@/components/portal/forms";
import { Container, PageHero, PublicLayout } from "@/components/portal/site";
import { EmptyState, Pager } from "@/components/portal/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToday } from "@/hooks/use-today";
import { daysBetween } from "@/lib/format";
import { publicOpps } from "@/lib/selectors";
import { seo } from "@/lib/seo";
import { useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  taluka: z.string().optional(),
  theme: z.string().optional(),
  group: z.string().optional(),
  deadline: z.string().optional(),
  status: z.string().optional(),
  page: z.coerce.number().optional(),
});
type OppSearch = z.infer<typeof searchSchema>;

export const Route = createFileRoute("/opportunities/")({
  validateSearch: searchSchema,
  head: () => seo("CSR Opportunities", "Search and filter CSR opportunities in Jalgaon district by taluka, theme, beneficiary group, deadline and status."),
  component: OpportunitiesPage,
});

const PAGE_SIZE = 6;
const DEADLINES = [
  { value: "30", label: "Within 30 days" },
  { value: "60", label: "Within 60 days" },
  { value: "90", label: "Within 90 days" },
  { value: "past", label: "Deadline passed" },
];

function OpportunitiesPage() {
  const db = useDb();
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const today = useToday();
  const [showFilters, setShowFilters] = useState(false);
  const all = publicOpps(db);
  const update = (patch: OppSearch) =>
    void navigate({ search: (prev) => ({ ...prev, page: undefined, ...patch }), replace: true, resetScroll: false });

  const q = (s.q ?? "").trim().toLowerCase();
  const results = all.filter((o) => {
    if (q && !`${o.title} ${o.companyName} ${o.description} ${o.eligibility} ${o.location}`.toLowerCase().includes(q)) return false;
    if (s.location && o.location !== s.location) return false;
    if (s.taluka && o.taluka !== s.taluka) return false;
    if (s.theme && o.theme !== s.theme) return false;
    if (s.group && o.beneficiaryGroup !== s.group) return false;
    if (s.status && o.status !== s.status) return false;
    if (s.deadline && today) {
      const left = daysBetween(today, o.deadline);
      if (s.deadline === "past" ? left >= 0 : left < 0 || left > Number(s.deadline)) return false;
    }
    return true;
  });
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, s.page ?? 1), pages);
  const slice = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const active = [s.location, s.taluka, s.theme, s.group, s.deadline, s.status].filter(Boolean).length;
  const locations = [...new Set(all.map((o) => o.location))].toSorted();
  const clear = () => void navigate({ search: {}, replace: true, resetScroll: false });

  return (
    <PublicLayout>
      <PageHero eyebrow="Opportunity module" title="CSR Opportunities" text="Browse opportunities published by companies for education, digital literacy, IT skills and employability programmes across Jalgaon.">
        <div className="relative mt-8 max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input value={s.q ?? ""} onChange={(e) => update({ q: e.target.value || undefined })} aria-label="Search opportunities"
            placeholder="Search by title, company, place or keyword" className="h-14 rounded-full bg-background pl-12 text-base shadow-card" />
        </div>
      </PageHero>
      <Container className="grid gap-8 py-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside>
          <Button variant="outline" className="w-full rounded-full lg:hidden" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
            <SlidersHorizontal /> {showFilters ? "Hide filters" : "Show filters"}{active ? ` (${active})` : ""}
          </Button>
          <div className={cn("panel mt-4 space-y-4 p-5 lg:sticky lg:top-24 lg:mt-0 lg:block", showFilters ? "block" : "hidden")}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Filters</h2>
              <Button variant="ghost" size="sm" onClick={clear} disabled={!active && !s.q}><RotateCcw /> Clear</Button>
            </div>
            <FilterSelect id="f-location" label="Location" value={s.location ?? ""} onChange={(v) => update({ location: v || undefined })} options={locations} allLabel="All locations" />
            <FilterSelect id="f-taluka" label="Taluka" value={s.taluka ?? ""} onChange={(v) => update({ taluka: v || undefined })} options={db.talukas} allLabel="All talukas" />
            <FilterSelect id="f-theme" label="CSR theme" value={s.theme ?? ""} onChange={(v) => update({ theme: v || undefined })} options={db.themes} allLabel="All themes" />
            <FilterSelect id="f-group" label="Beneficiary group" value={s.group ?? ""} onChange={(v) => update({ group: v || undefined })} options={db.groups} allLabel="All groups" />
            <FilterSelect id="f-deadline" label="Application deadline" value={s.deadline ?? ""} onChange={(v) => update({ deadline: v || undefined })} options={DEADLINES} allLabel="Any deadline" />
            <FilterSelect id="f-status" label="Opportunity status" value={s.status ?? ""} onChange={(v) => update({ status: v || undefined })} options={["Open", "Closed"]} allLabel="Any status" />
          </div>
        </aside>
        <div>
          <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
            {results.length} {results.length === 1 ? "opportunity" : "opportunities"} found
          </p>
          {slice.length === 0 ? (
            <EmptyState title="No opportunities match your search" text="Try removing a filter or searching for a different keyword."
              action={<Button variant="outline" className="rounded-full" onClick={clear}>Clear search and filters</Button>} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">{slice.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
          )}
          <Pager page={page} pages={pages} onPage={(p) => void navigate({ search: (prev) => ({ ...prev, page: p }) })} />
        </div>
      </Container>
    </PublicLayout>
  );
}
