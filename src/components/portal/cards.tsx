import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CalendarDays, Clock, GraduationCap, IndianRupee, Languages, MapPin, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { fmtDate, inrShort } from "@/lib/format";
import type { Course, Opportunity } from "@/lib/types";
import { Badge, StatusBadge } from "./ui";

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
      {icon}<span className="truncate">{children}</span>
    </li>
  );
}

const cardCls = "panel flex h-full flex-col p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift";

export function OpportunityCard({ o, action }: { o: Opportunity; action?: ReactNode }) {
  return (
    <article className={cardCls}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand">{o.theme}</Badge>
        <StatusBadge status={o.status} />
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground">{o.title}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-foreground/80"><Building2 className="size-4 shrink-0" />{o.companyName}</p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Meta icon={<MapPin />}>{o.location}, {o.taluka} taluka</Meta>
        <Meta icon={<IndianRupee />}>{inrShort(o.budgetMin)} – {inrShort(o.budgetMax)}</Meta>
        <Meta icon={<Clock />}>{o.duration}</Meta>
        <Meta icon={<CalendarDays />}>Apply by {fmtDate(o.deadline)}</Meta>
      </ul>
      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">Eligibility: </span>{o.eligibility}
      </p>
      <div className="mt-auto pt-5">
        {action ?? (
          <Button asChild variant="outline" className="w-full rounded-full">
            <Link to="/opportunities/$id" params={{ id: o.id }}>View Details <ArrowRight /></Link>
          </Button>
        )}
      </div>
    </article>
  );
}

export function CourseCard({ c, seatsLeft, action }: { c: Course; seatsLeft: number; action?: ReactNode }) {
  return (
    <article className={cardCls}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="teal">{c.category}</Badge>
        <StatusBadge status={c.fee} />
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground">{c.name}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-foreground/80"><GraduationCap className="size-4 shrink-0" />{c.instituteName}</p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Meta icon={<MapPin />}>{c.centre}, {c.taluka}</Meta>
        <Meta icon={<Clock />}>{c.duration}</Meta>
        <Meta icon={<Languages />}>{c.language}</Meta>
        <Meta icon={<Users />}>{seatsLeft} of {c.seats} seats left</Meta>
        <Meta icon={<CalendarDays />}>Apply by {fmtDate(c.deadline)}</Meta>
      </ul>
      <div className="mt-auto flex gap-2 pt-5">
        {action ?? (
          <>
            <Button asChild variant="outline" className="flex-1 rounded-full">
              <Link to="/courses/$id" params={{ id: c.id }}>View Details</Link>
            </Button>
            <Button asChild className="flex-1 rounded-full">
              <Link to="/courses/$id/apply" params={{ id: c.id }}>Apply Now</Link>
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
