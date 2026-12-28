import { addDays } from "./format";
import { docNamesFor } from "./seed";
import { getState, mutate } from "./store";
import type {
  AppStatus,
  Application,
  CategoryKind,
  Completion,
  ComplaintStatus,
  CourseInput,
  DocStatus,
  ExpenseStatus,
  MilestoneStatus,
  OppInput,
  OppStatus,
  Prefs,
  ProposalInput,
  ProposalStatus,
  Role,
  State,
  User,
  Verification,
} from "./types";

// Simulated backend for Phase 1. Each function is the seam a real API call replaces in Phase 2.

export const DEMO_USER: Record<Role, string> = {
  company: "u-company",
  ngo: "u-ngo",
  institute: "u-institute",
  student: "u-student",
  admin: "u-admin",
};

export const DEMO_PASSWORD = "Demo@123";

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

const uid = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 46656).toString(36)}`;

const actorOf = (u: Pick<User, "name" | "role">): string => {
  const label = { company: "Company", ngo: "NGO", institute: "Institute", student: "Student", admin: "Admin" }[u.role];
  return `${u.name} (${label})`;
};

function log(d: State, actor: string, action: string) {
  d.audit.unshift({ id: uid("log"), date: new Date().toISOString(), actor, action });
}

function notify(d: State, userId: string, title: string, body: string, view: string) {
  d.notices.unshift({ id: uid("n"), userId, title, body, date: todayISO(), read: false, view });
}

function notifyAdmins(d: State, title: string, body: string, view: string) {
  for (const u of d.users) if (u.role === "admin") notify(d, u.id, title, body, view);
}

function step(d: State, n: number) {
  d.workflow[String(n)] = true;
}

/** Marks a step of the guided demo as done (used for steps that are completed by viewing something). */
export function markStep(n: number): void {
  if (getState().workflow[String(n)]) return;
  mutate((d) => step(d, n));
}

export function resetWorkflow(): void {
  mutate((d) => {
    d.workflow = {};
  });
}

/* ------------------------------ Sign-in (simulated) ------------------------------ */

export type AuthResult = { ok: true; user: User } | { ok: false; error: string };

export function login(email: string, password: string): AuthResult {
  const user = getState().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) return { ok: false, error: "Email or password is incorrect." };
  if (!user.active) return { ok: false, error: "This account has been deactivated by the administrator." };
  mutate((d) => {
    d.sessionUserId = user.id;
  });
  return { ok: true, user };
}

export function loginAs(role: Role): User | null {
  const user = getState().users.find((u) => u.id === DEMO_USER[role]) ?? null;
  if (user) {
    mutate((d) => {
      d.sessionUserId = user.id;
    });
  }
  return user;
}

export function logout(): void {
  mutate((d) => {
    d.sessionUserId = null;
  });
}

export interface RegisterInput {
  role: Role;
  name: string;
  orgName: string;
  email: string;
  mobile: string;
  password: string;
  taluka: string;
  profile: Record<string, string>;
}

export function register(input: RegisterInput): AuthResult {
  const email = input.email.trim().toLowerCase();
  if (getState().users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: "An account with this email already exists. Try logging in instead." };
  }
  const isStudent = input.role === "student";
  const user: User = {
    id: uid("u"),
    role: input.role,
    name: input.name.trim(),
    orgName: input.orgName.trim(),
    email,
    mobile: input.mobile.trim(),
    password: input.password,
    taluka: input.taluka,
    verification: isStudent ? "Verified" : "Pending",
    verificationNote: "",
    active: true,
    joined: todayISO(),
    profileComplete: false,
    profile: input.profile,
    prefs: { email: true, sms: false, inApp: true },
  };
  mutate((d) => {
    d.users.push(user);
    d.sessionUserId = user.id;
    docNamesFor(user.role).forEach((name, i) => {
      d.docs.push({ id: `doc-${user.id}-${i}`, ownerId: user.id, name, status: "Not Uploaded", fileName: "", uploadedOn: "", note: "" });
    });
    notify(d, user.id, "Welcome to CSR Connected Portal", "Complete your profile to get the most from the portal.", "profile");
    if (!isStudent) {
      notifyAdmins(d, "New organisation registered", `${user.orgName} is waiting for verification.`, "verification");
    }
    log(d, actorOf(user), `Registered ${user.orgName || user.name}`);
  });
  return { ok: true, user };
}

export interface UserPatch {
  name?: string;
  orgName?: string;
  mobile?: string;
  taluka?: string;
  profile?: Record<string, string>;
  profileComplete?: boolean;
}

export function updateUser(id: string, patch: UserPatch): void {
  mutate((d) => {
    const u = d.users.find((x) => x.id === id);
    if (!u) return;
    if (patch.name !== undefined) u.name = patch.name;
    if (patch.orgName !== undefined) u.orgName = patch.orgName;
    if (patch.mobile !== undefined) u.mobile = patch.mobile;
    if (patch.taluka !== undefined) u.taluka = patch.taluka;
    if (patch.profile) u.profile = { ...u.profile, ...patch.profile };
    if (patch.profileComplete !== undefined) u.profileComplete = patch.profileComplete;
    log(d, actorOf(u), "Updated profile details");
  });
}

export function changePassword(id: string, password: string): void {
  mutate((d) => {
    const u = d.users.find((x) => x.id === id);
    if (u) u.password = password;
  });
}

export function resetPasswordByEmail(email: string): boolean {
  const u = getState().users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u) return false;
  mutate((d) => {
    const t = d.users.find((x) => x.id === u.id);
    if (t) t.password = DEMO_PASSWORD;
  });
  return true;
}

export function setPrefs(id: string, prefs: Prefs): void {
  mutate((d) => {
    const u = d.users.find((x) => x.id === id);
    if (u) u.prefs = prefs;
  });
}

/* ------------------------------ Opportunities ------------------------------ */

export function saveOpportunity(user: User, input: OppInput, opts: { id: string | null; submit: boolean }): string {
  const id = opts.id ?? uid("opp");
  mutate((d) => {
    const status: OppStatus = opts.submit ? "Open" : "Draft";
    const existing = d.opportunities.find((o) => o.id === id);
    if (existing) {
      Object.assign(existing, input, { status, moderation: opts.submit ? "Pending Review" : existing.moderation });
    } else {
      d.opportunities.unshift({
        ...input, id, companyId: user.id, companyName: user.orgName, status,
        moderation: "Pending Review", created: todayISO(),
      });
    }
    if (opts.submit) {
      step(d, 1);
      notifyAdmins(d, "New opportunity published", `${user.orgName} published “${input.title}”. Review the listing.`, "moderation");
      for (const n of d.users) {
        if (n.role === "ngo" && n.active) notify(d, n.id, "New CSR opportunity", `${user.orgName} published “${input.title}”.`, "browse");
      }
    }
    log(d, actorOf(user), `${opts.submit ? "Published" : "Saved draft of"} opportunity ${input.title}`);
  });
  return id;
}

export function setOpportunityStatus(id: string, status: OppStatus, actor: User): void {
  mutate((d) => {
    const o = d.opportunities.find((x) => x.id === id);
    if (!o) return;
    o.status = status;
    log(d, actorOf(actor), `Marked opportunity ${o.title} as ${status}`);
  });
}

export function deleteOpportunity(id: string, actor: User): void {
  mutate((d) => {
    const o = d.opportunities.find((x) => x.id === id);
    d.opportunities = d.opportunities.filter((x) => x.id !== id);
    if (o) log(d, actorOf(actor), `Deleted opportunity ${o.title}`);
  });
}

export function moderateOpportunity(id: string, decision: "Approved" | "Rejected", actor: User): void {
  mutate((d) => {
    const o = d.opportunities.find((x) => x.id === id);
    if (!o) return;
    o.moderation = decision;
    if (decision === "Rejected") o.status = "Rejected";
    else if (o.status === "Rejected") o.status = "Open";
    notify(d, o.companyId, `Listing ${decision.toLowerCase()}`, `Your opportunity “${o.title}” was ${decision.toLowerCase()} by the portal administrator.`, "my-opportunities");
    log(d, actorOf(actor), `${decision} listing ${o.title}`);
  });
}

/* ------------------------------ Proposals ------------------------------ */

export function saveProposal(user: User, input: ProposalInput, opts: { id: string | null; submit: boolean }): string {
  const id = opts.id ?? uid("prop");
  mutate((d) => {
    const status: ProposalStatus = opts.submit ? "Submitted" : "Draft";
    const submittedOn = opts.submit ? todayISO() : "";
    const existing = d.proposals.find((p) => p.id === id);
    if (existing) Object.assign(existing, input, { status, submittedOn });
    else d.proposals.unshift({ ...input, id, ngoId: user.id, ngoName: user.orgName, status, submittedOn, note: "", response: "" });
    if (opts.submit) {
      step(d, 3);
      const o = d.opportunities.find((x) => x.id === input.opportunityId);
      if (o) notify(d, o.companyId, "New proposal received", `${user.orgName} submitted “${input.title}” for ${o.title}.`, "proposals");
      notifyAdmins(d, "Proposal submitted", `${user.orgName} submitted “${input.title}”.`, "proposals");
    }
    log(d, actorOf(user), `${opts.submit ? "Submitted" : "Saved draft of"} proposal ${input.title}`);
  });
  return id;
}

export function deleteProposal(id: string, actor: User): void {
  mutate((d) => {
    const p = d.proposals.find((x) => x.id === id);
    d.proposals = d.proposals.filter((x) => x.id !== id);
    if (p) log(d, actorOf(actor), `Deleted draft proposal ${p.title}`);
  });
}

export function setProposalStatus(id: string, status: ProposalStatus, note: string, actor: User): void {
  mutate((d) => {
    const p = d.proposals.find((x) => x.id === id);
    if (!p) return;
    p.status = status;
    if (note.trim()) p.note = note.trim();
    const o = d.opportunities.find((x) => x.id === p.opportunityId);
    if (status === "Shortlisted" || status === "Selected" || status === "Not Selected") step(d, 5);
    if (status === "Selected" && o && !d.projects.some((x) => x.proposalId === p.id)) {
      const start = todayISO();
      d.projects.unshift({
        id: uid("proj"), proposalId: p.id, opportunityId: o.id, title: p.title,
        description: `${p.objectives} ${p.activities}`.trim(),
        companyId: o.companyId, companyName: o.companyName, ngoId: p.ngoId, ngoName: p.ngoName,
        location: p.location || o.location, taluka: o.taluka, start, end: addDays(start, 270), status: "Active",
        target: 300, enrolled: 0, women: 0, youth: 0, approvedBudget: p.budget, released: 0,
        milestones: [
          { id: uid("ms"), title: "Community mobilisation and enrolment", due: addDays(start, 30), status: "Not Started" },
          { id: uid("ms"), title: "Baseline assessment", due: addDays(start, 60), status: "Not Started" },
          { id: uid("ms"), title: "Training delivery completed", due: addDays(start, 210), status: "Not Started" },
          { id: uid("ms"), title: "End-line assessment and final report", due: addDays(start, 260), status: "Not Started" },
        ],
        reports: [], expenses: [], messages: [], closureNote: "",
      });
      notify(d, p.ngoId, "Project workspace created", `A project workspace is ready for “${p.title}”.`, "projects");
    }
    const view = status === "Clarification Requested" ? "status" : "status";
    notify(d, p.ngoId, `Proposal ${status.toLowerCase()}`, `“${p.title}” is now marked ${status}.${note.trim() ? ` Note: ${note.trim()}` : ""}`, view);
    log(d, actorOf(actor), `Recorded ${status} for proposal ${p.title}`);
  });
}

export function respondClarification(id: string, text: string, actor: User): void {
  mutate((d) => {
    const p = d.proposals.find((x) => x.id === id);
    if (!p) return;
    p.response = text.trim();
    p.status = "Under Review";
    const o = d.opportunities.find((x) => x.id === p.opportunityId);
    if (o) notify(d, o.companyId, "Clarification received", `${p.ngoName} responded on “${p.title}”.`, "proposals");
    log(d, actorOf(actor), `Responded to clarification on ${p.title}`);
  });
}

/* ------------------------------ Courses and applications ------------------------------ */

export function saveCourse(user: User, input: CourseInput, id: string | null): string {
  const cid = id ?? uid("crs");
  mutate((d) => {
    const existing = d.courses.find((c) => c.id === cid);
    if (existing) Object.assign(existing, input);
    else {
      d.courses.unshift({ ...input, id: cid, instituteId: user.id, instituteName: user.orgName, published: true, moderation: "Pending Review" });
      step(d, 6);
      notifyAdmins(d, "New course published", `${user.orgName} published “${input.name}”.`, "courses");
    }
    log(d, actorOf(user), `${existing ? "Updated" : "Created"} course ${input.name}`);
  });
  return cid;
}

export function toggleCourse(id: string, actor: User): void {
  mutate((d) => {
    const c = d.courses.find((x) => x.id === id);
    if (!c) return;
    c.published = !c.published;
    log(d, actorOf(actor), `${c.published ? "Published" : "Unpublished"} course ${c.name}`);
  });
}

export function deleteCourse(id: string, actor: User): void {
  mutate((d) => {
    const c = d.courses.find((x) => x.id === id);
    d.courses = d.courses.filter((x) => x.id !== id);
    d.applications = d.applications.filter((a) => a.courseId !== id);
    if (c) log(d, actorOf(actor), `Removed course ${c.name}`);
  });
}

export function moderateCourse(id: string, decision: "Approved" | "Rejected", actor: User): void {
  mutate((d) => {
    const c = d.courses.find((x) => x.id === id);
    if (!c) return;
    c.moderation = decision;
    if (decision === "Rejected") c.published = false;
    notify(d, c.instituteId, `Course ${decision.toLowerCase()}`, `“${c.name}” was ${decision.toLowerCase()} by the portal administrator.`, "my-courses");
    log(d, actorOf(actor), `${decision} course ${c.name}`);
  });
}

export function addCentre(user: User, input: { name: string; address: string; taluka: string; capacity: number }): void {
  mutate((d) => {
    d.centres.push({ id: uid("cen"), instituteId: user.id, ...input });
    log(d, actorOf(user), `Added training centre ${input.name}`);
  });
}

export function deleteCentre(id: string): void {
  mutate((d) => {
    d.centres = d.centres.filter((c) => c.id !== id);
  });
}

export type ApplyResult = { ok: true; application: Application } | { ok: false; error: string };

export function applyCourse(user: User, courseId: string, statement: string): ApplyResult {
  const s = getState();
  const course = s.courses.find((c) => c.id === courseId);
  if (!course) return { ok: false, error: "This course is no longer available." };
  const dup = s.applications.some((a) => a.courseId === courseId && a.studentId === user.id && a.status !== "Withdrawn");
  if (dup) return { ok: false, error: "You have already applied for this course." };
  const application: Application = {
    id: uid("app"),
    ref: `JAL-APP-${new Date().getFullYear()}-${String(10000 + Math.floor(Math.random() * 89999))}`,
    courseId, studentId: user.id, studentName: user.name, date: todayISO(), status: "Submitted",
    note: "", statement: statement.trim(), infoResponse: "", enrolled: false, attendance: [], score: null,
    completion: "Not Started",
  };
  mutate((d) => {
    d.applications.unshift(application);
    step(d, 7);
    notify(d, course.instituteId, "New course application", `${user.name} applied for ${course.name}.`, "applications");
    notify(d, user.id, "Application submitted", `Your reference number is ${application.ref}.`, "status");
    log(d, actorOf(user), `Applied for course ${course.name}`);
  });
  return { ok: true, application };
}

export function setApplicationStatus(id: string, status: AppStatus, note: string, actor: User): void {
  mutate((d) => {
    const a = d.applications.find((x) => x.id === id);
    if (!a) return;
    a.status = status;
    a.note = note.trim();
    if (status !== "Selected") a.enrolled = false;
    if (actor.role !== "student") step(d, 8);
    const c = d.courses.find((x) => x.id === a.courseId);
    notify(d, a.studentId, "Application update", `Your application ${a.ref} for ${c?.name ?? "the course"} is now ${status}.`, "status");
    log(d, actorOf(actor), `Set application ${a.ref} to ${status}`);
  });
}

export function respondInfo(id: string, text: string, actor: User): void {
  mutate((d) => {
    const a = d.applications.find((x) => x.id === id);
    if (!a) return;
    a.infoResponse = text.trim();
    a.status = "Under Review";
    const c = d.courses.find((x) => x.id === a.courseId);
    if (c) notify(d, c.instituteId, "Information received", `${a.studentName} replied on application ${a.ref}.`, "applications");
    log(d, actorOf(actor), `Provided more information for ${a.ref}`);
  });
}

export function setEnrolled(id: string, enrolled: boolean, actor: User): void {
  mutate((d) => {
    const a = d.applications.find((x) => x.id === id);
    if (!a) return;
    a.enrolled = enrolled;
    a.completion = enrolled ? "In Progress" : "Not Started";
    const c = d.courses.find((x) => x.id === a.courseId);
    if (enrolled) notify(d, a.studentId, "You are enrolled", `You are enrolled in ${c?.name ?? "your course"}.`, "enrolment");
    log(d, actorOf(actor), `${enrolled ? "Enrolled" : "Removed enrolment of"} ${a.studentName}`);
  });
}

export function saveAttendance(date: string, marks: Record<string, boolean>, actor: User): void {
  mutate((d) => {
    for (const [appId, present] of Object.entries(marks)) {
      const a = d.applications.find((x) => x.id === appId);
      if (!a) continue;
      a.attendance = [...a.attendance.filter((r) => r.date !== date), { date, present }].toSorted((x, y) =>
        x.date.localeCompare(y.date),
      );
    }
    log(d, actorOf(actor), `Recorded attendance for ${date}`);
  });
}

export function setScore(id: string, score: number | null, actor: User): void {
  mutate((d) => {
    const a = d.applications.find((x) => x.id === id);
    if (!a) return;
    a.score = score;
    log(d, actorOf(actor), `Updated assessment for ${a.studentName}`);
  });
}

export function setCompletion(id: string, completion: Completion, actor: User): void {
  mutate((d) => {
    const a = d.applications.find((x) => x.id === id);
    if (!a) return;
    a.completion = completion;
    const c = d.courses.find((x) => x.id === a.courseId);
    notify(d, a.studentId, "Course status updated", `${c?.name ?? "Your course"} is marked ${completion}.`, "progress");
    log(d, actorOf(actor), `Marked ${a.studentName} as ${completion}`);
  });
}

/* ------------------------------ Projects ------------------------------ */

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
  input: { period: string; summary: string; reached: number; challenges: string },
  actor: User,
): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    if (!p) return;
    p.reports.unshift({ id: uid("rep"), date: todayISO(), ...input, status: "Submitted", reviewNote: "" });
    p.enrolled = Math.max(p.enrolled, input.reached);
    step(d, 10);
    notify(d, p.companyId, "Progress report submitted", `${p.ngoName} submitted the ${input.period} report for ${p.title}.`, "reports");
    log(d, actorOf(actor), `Submitted progress report (${input.period}) for ${p.title}`);
  });
}

export function reviewReport(projectId: string, reportId: string, note: string, actor: User): void {
  mutate((d) => {
    const p = d.projects.find((x) => x.id === projectId);
    const r = p?.reports.find((x) => x.id === reportId);
    if (!p || !r) return;
    r.status = "Reviewed";
    r.reviewNote = note.trim();
    notify(d, p.ngoId, "Report reviewed", `${p.companyName} reviewed your ${r.period} report.`, "reports");
    log(d, actorOf(actor), `Reviewed progress report (${r.period}) for ${p.title}`);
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

/* ------------------------------ Verification, documents, admin ------------------------------ */

export function setVerification(userId: string, status: Verification, note: string, actor: User): void {
  mutate((d) => {
    const u = d.users.find((x) => x.id === userId);
    if (!u) return;
    u.verification = status;
    u.verificationNote = note.trim();
    if (u.role === "ngo") step(d, 4);
    notify(d, u.id, "Verification status updated", `Your portal verification status is now ${status}.`, "verification");
    log(d, actorOf(actor), `Marked ${u.orgName || u.name} as ${status}`);
  });
}

export function setUserActive(userId: string, active: boolean, actor: User): void {
  mutate((d) => {
    const u = d.users.find((x) => x.id === userId);
    if (!u) return;
    u.active = active;
    log(d, actorOf(actor), `${active ? "Reactivated" : "Deactivated"} account ${u.orgName || u.name}`);
  });
}

export function uploadDoc(docId: string, fileName: string, actor: User): void {
  mutate((d) => {
    const doc = d.docs.find((x) => x.id === docId);
    if (!doc) return;
    doc.status = "Uploaded";
    doc.fileName = fileName;
    doc.uploadedOn = todayISO();
    doc.note = "";
    notifyAdmins(d, "Document submitted", `${actor.orgName || actor.name} submitted ${doc.name}.`, "documents");
    log(d, actorOf(actor), `Submitted document ${doc.name} (demo – file not stored)`);
  });
}

export function removeDoc(docId: string): void {
  mutate((d) => {
    const doc = d.docs.find((x) => x.id === docId);
    if (!doc) return;
    doc.status = "Not Uploaded";
    doc.fileName = "";
    doc.uploadedOn = "";
    doc.note = "";
  });
}

export function setDocStatus(docId: string, status: DocStatus, note: string, actor: User): void {
  mutate((d) => {
    const doc = d.docs.find((x) => x.id === docId);
    if (!doc) return;
    doc.status = status;
    doc.note = note.trim();
    notify(d, doc.ownerId, "Document reviewed", `${doc.name} is marked ${status}.`, "documents");
    log(d, actorOf(actor), `Marked document ${doc.name} as ${status}`);
  });
}

export function addComplaint(user: User, subject: string, detail: string): void {
  mutate((d) => {
    d.complaints.unshift({
      id: uid("cmp"), fromId: user.id, fromName: user.orgName || user.name, role: user.role,
      subject: subject.trim(), detail: detail.trim(), status: "Open", date: todayISO(), response: "",
    });
    notifyAdmins(d, "New complaint", `${user.orgName || user.name}: ${subject.trim()}`, "complaints");
    log(d, actorOf(user), `Raised an issue: ${subject.trim()}`);
  });
}

export function updateComplaint(id: string, status: ComplaintStatus, response: string, actor: User): void {
  mutate((d) => {
    const c = d.complaints.find((x) => x.id === id);
    if (!c) return;
    c.status = status;
    c.response = response.trim();
    notify(d, c.fromId, "Update on your issue", `“${c.subject}” is now ${status}.`, c.role === "student" ? "help" : "notifications");
    log(d, actorOf(actor), `Updated complaint “${c.subject}” to ${status}`);
  });
}

export function addCategory(kind: CategoryKind, value: string, actor: User): boolean {
  const v = value.trim();
  if (!v || getState()[kind].some((x) => x.toLowerCase() === v.toLowerCase())) return false;
  mutate((d) => {
    d[kind].push(v);
    log(d, actorOf(actor), `Added ${v} to ${kind}`);
  });
  return true;
}

export function removeCategory(kind: CategoryKind, value: string, actor: User): void {
  mutate((d) => {
    d[kind] = d[kind].filter((x) => x !== value);
    log(d, actorOf(actor), `Removed ${value} from ${kind}`);
  });
}

export function addEnquiry(input: { name: string; email: string; subject: string; message: string }): void {
  mutate((d) => {
    d.enquiries.unshift({ id: uid("enq"), ...input, date: todayISO() });
    notifyAdmins(d, "New contact enquiry", `${input.name}: ${input.subject}`, "complaints");
  });
}

/* ------------------------------ Notifications ------------------------------ */

export function markRead(id: string): void {
  mutate((d) => {
    const n = d.notices.find((x) => x.id === id);
    if (n) n.read = true;
  });
}

export function markAllRead(userId: string): void {
  mutate((d) => {
    for (const n of d.notices) if (n.userId === userId) n.read = true;
  });
}

export function clearNotices(userId: string): void {
  mutate((d) => {
    d.notices = d.notices.filter((n) => n.userId !== userId);
  });
}

/* ------------------------------ Derived helpers ------------------------------ */

export function seatsLeft(db: State, courseId: string): number {
  const c = db.courses.find((x) => x.id === courseId);
  if (!c) return 0;
  const taken = db.applications.filter((a) => a.courseId === courseId && a.status === "Selected").length;
  return Math.max(0, c.seats - taken);
}

export function attendancePct(a: Application): number | null {
  if (a.attendance.length === 0) return null;
  return Math.round((a.attendance.filter((r) => r.present).length / a.attendance.length) * 100);
}
