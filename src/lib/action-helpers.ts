import { getState, mutate } from "./store";
import type { State, User } from "./types";

// Shared helpers for the simulated backend (Phase 1). Phase 2 replaces these action modules with API calls.

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const uid = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 46656).toString(36)}`;

const ROLE_SHORT = { company: "Company", ngo: "NGO", institute: "Institute", student: "Student", admin: "Admin" };

export const actorOf = (u: Pick<User, "name" | "role">): string => `${u.name} (${ROLE_SHORT[u.role]})`;

export function log(d: State, actor: string, action: string) {
  d.audit.unshift({ id: uid("log"), date: new Date().toISOString(), actor, action });
}

export function notify(d: State, userId: string, title: string, body: string, view: string) {
  d.notices.unshift({ id: uid("n"), userId, title, body, date: todayISO(), read: false, view });
}

export function notifyAdmins(d: State, title: string, body: string, view: string) {
  for (const u of d.users) if (u.role === "admin") notify(d, u.id, title, body, view);
}

export function step(d: State, n: number) {
  d.workflow[String(n)] = true;
}

/** Marks a step of the guided demo as done (for steps completed by viewing something). */
export function markStep(n: number): void {
  if (getState().workflow[String(n)]) return;
  mutate((d) => step(d, n));
}

export function resetWorkflow(): void {
  mutate((d) => {
    d.workflow = {};
  });
}
