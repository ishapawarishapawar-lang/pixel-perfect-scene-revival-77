import { actorOf, log, notify, step, todayISO, uid } from "./action-helpers";
import { mutate } from "./store";
import type { ExpenseStatus, MilestoneStatus, User } from "./types";


export function addMilestone(projectId: string, title: string, due: string, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.milestones.push({ id: uid("ms"), title, due, status: "Not Started" });
    log(d, actorOf(actor), `Added milestone “${title}” to ${p.title}`);
  });
}

export function setMilestoneStatus(projectId: string, milestoneId: string, status: MilestoneStatus, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    const m = p?.milestones.find((x) => x.id === milestoneId);
    if (!p || !m) return;
    m.status = status;
    notify(d, p.companyId, "Milestone updated", `“${m.title}” is now ${status}.`, "milestones");
    log(d, actorOf(actor), `Set milestone “${m.title}” to ${status}`);
  });
}

export function addReport(
  projectId: string,
  input: { period: string; summary: string; reached: number; challenges: string; nextPlan: string },
  actor: User,
): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.reports.unshift({ id: uid("rep"), date: todayISO(), ...input, status: "Submitted", reviewNote: "", version: 1 });
    p.enrolled = Math.max(p.enrolled, input.reached);
    step(d, 10);
    notify(d, p.companyId, "Progress report submitted", `${p.ngoName} submitted the ${input.period} report for ${p.title}.`, "reports");
    log(d, actorOf(actor), `Submitted progress report (${input.period}) for ${p.title}`);
  });
}

export function resubmitReport(projectId: string, reportId: string, summary: string, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    const r = p?.reports.find((x) => x.id === reportId);
    if (!p || !r) return;
    r.summary = summary.trim();
    r.status = "Submitted";
    r.version += 1;
    notify(d, p.companyId, "Report resubmitted", `${p.ngoName} resubmitted the ${r.period} report (version ${r.version}).`, "reports");
    log(d, actorOf(actor), `Resubmitted progress report (${r.period}) for ${p.title}, version ${r.version}`);
  });
}

export function reviewReport(
  projectId: string,
  reportId: string,
  note: string,
  actor: User,
  outcome: "Reviewed" | "Returned" = "Reviewed",
): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    const r = p?.reports.find((x) => x.id === reportId);
    if (!p || !r) return;
    r.status = outcome;
    r.reviewNote = note.trim();
    notify(d, p.ngoId, outcome === "Returned" ? "Report returned for correction" : "Report reviewed", `${p.companyName} ${outcome === "Returned" ? "returned" : "reviewed"} your ${r.period} report.`, "reports");
    log(d, actorOf(actor), `${outcome} progress report (${r.period}) for ${p.title}`);
  });
}

export function addExpense(
  projectId: string,
  input: { head: string; amount: number; note: string },
  actor: User,
): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.expenses.unshift({ id: uid("exp"), date: todayISO(), ...input, status: "Reported" });
    notify(d, p.companyId, "Expenditure reported", `${p.ngoName} reported ${input.head} for review.`, "finance");
    log(d, actorOf(actor), `Reported expenditure: ${input.head}`);
  });
}

export function setExpenseStatus(projectId: string, expenseId: string, status: ExpenseStatus, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    const e = p?.expenses.find((x) => x.id === expenseId);
    if (!p || !e) return;
    e.status = status;
    notify(d, p.ngoId, "Expenditure reviewed", `“${e.head}” is now marked ${status}.`, "utilisation");
    log(d, actorOf(actor), `Marked expenditure “${e.head}” as ${status}`);
  });
}

export function setReleased(projectId: string, amount: number, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.released = amount;
    notify(d, p.ngoId, "Released amount recorded", `${p.companyName} recorded the amount released for ${p.title}.`, "utilisation");
    log(d, actorOf(actor), `Recorded amount released (as reported) for ${p.title}`);
  });
}

export function updateBeneficiaries(
  projectId: string,
  input: { target: number; enrolled: number; women: number; youth: number },
  actor: User,
): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    Object.assign(p, input);
    log(d, actorOf(actor), `Updated beneficiary summary for ${p.title}`);
  });
}

export function postMessage(projectId: string, text: string, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.messages.push({ id: uid("msg"), date: new Date().toISOString(), from: actor.name, role: actor.role, text: text.trim() });
    const other = actor.id === p.companyId ? p.ngoId : p.companyId;
    notify(d, other, "New project message", `${actor.name} posted a message on ${p.title}.`, "projects");
  });
}

export function requestClosure(projectId: string, note: string, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.status = "Closure Requested";
    p.closureNote = note.trim();
    notify(d, p.companyId, "Closure requested", `${p.ngoName} requested closure of ${p.title}.`, "projects");
    log(d, actorOf(actor), `Requested closure of ${p.title}`);
  });
}

export function setProjectStatus(projectId: string, status: "Active" | "Closed", actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.status = status;
    notify(d, p.ngoId, status === "Closed" ? "Project closed" : "Project reopened", `${p.title} is now ${status}.`, "projects");
    log(d, actorOf(actor), `Marked project ${p.title} as ${status}`);
  });
}
