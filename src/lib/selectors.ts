import type { Course, Opportunity, Role, State } from "./types";

/** Listings are public once published, unless the administrator has rejected them. */
export const isPublicOpp = (o: Opportunity): boolean =>
  (o.status === "Open" || o.status === "Closed") && o.moderation !== "Rejected";

export const isPublicCourse = (c: Course): boolean => c.published && c.moderation !== "Rejected";

export const publicOpps = (db: State): Opportunity[] => db.opportunities.filter(isPublicOpp);
export const publicCourses = (db: State): Course[] => db.courses.filter(isPublicCourse);

export const budgetRange = (o: Pick<Opportunity, "budgetMin" | "budgetMax">, short: (n: number) => string): string =>
  `${short(o.budgetMin)} – ${short(o.budgetMax)}`;

export const HOME_VIEW: Record<Role, string> = {
  company: "overview", ngo: "overview", institute: "overview", student: "overview", admin: "overview",
};
