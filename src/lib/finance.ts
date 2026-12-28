import type { Project } from "./types";

export interface FinanceSummary {
  approved: number;
  released: number;
  reported: number;
  underReview: number;
  accepted: number;
  queried: number;
  unspent: number;
}

/**
 * The portal only records figures; it never moves money.
 * Reported = everything the implementer has submitted. Accepted = entries the company accepted.
 * Unspent balance = amount released (as reported) minus expenditure reported.
 */
export function financeSummary(p: Pick<Project, "approvedBudget" | "released" | "expenses">): FinanceSummary {
  const sum = (statuses: string[]) =>
    p.expenses.filter((e) => statuses.includes(e.status)).reduce((t, e) => t + e.amount, 0);
  const reported = p.expenses.reduce((t, e) => t + e.amount, 0);
  return {
    approved: p.approvedBudget,
    released: p.released,
    reported,
    underReview: sum(["Reported", "Under Review"]),
    accepted: sum(["Accepted"]),
    queried: sum(["Queried"]),
    unspent: p.released - reported,
  };
}
