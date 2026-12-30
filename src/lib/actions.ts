import { actorOf, log, notify, notifyAdmins, step, todayISO, uid } from "./action-helpers";
import { addDays } from "./format";
import { docNamesFor } from "./seed";
import { getState, mutate } from "./store";
import type { OppInput, OppStatus, Prefs, ProposalInput, ProposalStatus, Role, User } from "./types";

// Simulated backend for Phase 1. Each function is the seam a real API call replaces in Phase 2.

export const DEMO_USER: Record<Role, string> = {
  company: "u-company",
  ngo: "u-ngo",
  institute: "u-institute",
  student: "u-student",
  admin: "u-admin",
};

export const DEMO_PASSWORD = "Demo@123";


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
