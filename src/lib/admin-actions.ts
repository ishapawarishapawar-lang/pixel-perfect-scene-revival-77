import { actorOf, log, notify, notifyAdmins, step, todayISO, uid } from "./action-helpers";
import { getState, mutate } from "./store";
import type { CategoryKind, ComplaintStatus, DocStatus, User, Verification } from "./types";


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
