import { actorOf, log, notify, notifyAdmins, step, todayISO, uid } from "./action-helpers";
import { getState, mutate } from "./store";
import type { AppStatus, Application, Completion, CourseInput, State, User } from "./types";


export function saveCourse(user: User, input: CourseInput, id: string | null): string {
  const cid = id ?? uid("crs");
  mutate((d) => {
    const existing = d.courses.find((c) => c.id === cid);
    if (existing) Object.assign(existing, input);
    else {
      d.courses.unshift({ ...input, id: cid, instituteId: user.id, instituteName: user.orgName, published: true, moderation: user.verification === "Verified" ? "Approved" : "Pending Review" });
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
