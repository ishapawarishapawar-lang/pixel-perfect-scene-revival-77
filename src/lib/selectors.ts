import type { Course, Opportunity, Role, State } from "./types";

/** Listings are public only after the company publishes them and the administrator approves them (PRD PUB-02). */
export const isPublicOpp = (o: Opportunity): boolean =>
  (o.status === "Open" || o.status === "Closed") && o.moderation === "Approved";

export const isPublicCourse = (c: Course): boolean => c.published && c.moderation === "Approved";

export const publicOpps = (db: State): Opportunity[] => db.opportunities.filter(isPublicOpp);
export const publicCourses = (db: State): Course[] => db.courses.filter(isPublicCourse);

export const budgetRange = (o: Pick<Opportunity, "budgetMin" | "budgetMax">, short: (n: number) => string): string =>
  `${short(o.budgetMin)} – ${short(o.budgetMax)}`;

export const HOME_VIEW: Record<Role, string> = {
  company: "overview", ngo: "overview", institute: "overview", student: "overview", admin: "overview",
};
