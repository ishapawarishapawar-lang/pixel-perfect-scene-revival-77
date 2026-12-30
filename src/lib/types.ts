export type Role = "company" | "ngo" | "institute" | "student" | "admin";
export type Verification = "Verified" | "Pending" | "Needs Clarification" | "Rejected";
export type Moderation = "Pending Review" | "Approved" | "Rejected";

export interface Prefs {
  email: boolean;
  sms: boolean;
  inApp: boolean;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  orgName: string;
  email: string;
  mobile: string;
  password: string;
  taluka: string;
  verification: Verification;
  verificationNote: string;
  active: boolean;
  joined: string;
  profileComplete: boolean;
  profile: Record<string, string>;
  prefs: Prefs;
}

export type OppStatus = "Draft" | "Open" | "Closed" | "Rejected";

export interface Opportunity {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  location: string;
  taluka: string;
  theme: string;
  beneficiaryGroup: string;
  budgetMin: number;
  budgetMax: number;
  duration: string;
  deadline: string;
  eligibility: string;
  description: string;
  status: OppStatus;
  moderation: Moderation;
  created: string;
}

export type OppInput = Omit<
  Opportunity,
  "id" | "companyId" | "companyName" | "status" | "moderation" | "created"
>;

export type ProposalStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Clarification Requested"
  | "Shortlisted"
  | "Selected"
  | "Not Selected";

export interface Proposal {
  id: string;
  opportunityId: string;
  ngoId: string;
  ngoName: string;
  title: string;
  problem: string;
  objectives: string;
  activities: string;
  beneficiaries: string;
  location: string;
  timeline: string;
  budget: number;
  outcomes: string;
  monitoring: string;
  status: ProposalStatus;
  submittedOn: string;
  note: string;
  response: string;
}

export type ProposalInput = Omit<
  Proposal,
  "id" | "ngoId" | "ngoName" | "status" | "submittedOn" | "note" | "response"
>;

export type MilestoneStatus = "Not Started" | "In Progress" | "Completed" | "Delayed";
export interface Milestone {
  id: string;
  title: string;
  due: string;
  status: MilestoneStatus;
}

export interface ProgressReport {
  id: string;
  date: string;
  period: string;
  summary: string;
  reached: number;
  challenges: string;
  nextPlan: string;
  status: "Submitted" | "Reviewed" | "Returned";
  reviewNote: string;
  version: number;
}

export type ExpenseStatus = "Reported" | "Under Review" | "Accepted" | "Queried";
export interface Expense {
  id: string;
  date: string;
  head: string;
  amount: number;
  note: string;
  status: ExpenseStatus;
}

export interface Message {
  id: string;
  date: string;
  from: string;
  role: Role;
  text: string;
}

export type ProjectStatus = "Active" | "Closure Requested" | "Closed";
export interface Project {
  id: string;
  proposalId: string;
  opportunityId: string;
  title: string;
  description: string;
  companyId: string;
  companyName: string;
  ngoId: string;
  ngoName: string;
  location: string;
  taluka: string;
  start: string;
  end: string;
  status: ProjectStatus;
  target: number;
  enrolled: number;
  women: number;
  youth: number;
  approvedBudget: number;
  released: number;
  milestones: Milestone[];
  reports: ProgressReport[];
  expenses: Expense[];
  messages: Message[];
  closureNote: string;
}

export type FeeType = "Free" | "Subsidised";
export interface Course {
  id: string;
  name: string;
  instituteId: string;
  instituteName: string;
  centre: string;
  location: string;
  taluka: string;
  category: string;
  duration: string;
  language: string;
  eligibility: string;
  seats: number;
  fee: FeeType;
  feeNote: string;
  schedule: string;
  startDate: string;
  deadline: string;
  description: string;
  published: boolean;
  moderation: Moderation;
}

export type CourseInput = Omit<
  Course,
  "id" | "instituteId" | "instituteName" | "published" | "moderation"
>;

export type AppStatus =
  | "Submitted"
  | "Under Review"
  | "More Information Required"
  | "Selected"
  | "Waitlisted"
  | "Not Selected"
  | "Withdrawn";

export type Completion = "Not Started" | "In Progress" | "Completed" | "Dropped";

export interface Application {
  id: string;
  ref: string;
  courseId: string;
  studentId: string;
  studentName: string;
  date: string;
  status: AppStatus;
  note: string;
  statement: string;
  infoResponse: string;
  enrolled: boolean;
  attendance: { date: string; present: boolean }[];
  score: number | null;
  completion: Completion;
}

export interface Centre {
  id: string;
  instituteId: string;
  name: string;
  address: string;
  taluka: string;
  capacity: number;
}

export type DocStatus = "Not Uploaded" | "Uploaded" | "Verified" | "Needs Clarification" | "Rejected";
export interface Doc {
  id: string;
  ownerId: string;
  name: string;
  status: DocStatus;
  fileName: string;
  uploadedOn: string;
  note: string;
}

export interface Notice {
  id: string;
  userId: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  view: string;
}

export type ComplaintStatus = "Open" | "In Progress" | "Resolved";
export interface Complaint {
  id: string;
  fromId: string;
  fromName: string;
  role: Role;
  subject: string;
  detail: string;
  status: ComplaintStatus;
  date: string;
  response: string;
}

export interface Audit {
  id: string;
  date: string;
  actor: string;
  action: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

export type CategoryKind = "themes" | "talukas" | "groups";

export interface State {
  hydrated: boolean;
  sessionUserId: string | null;
  users: User[];
  opportunities: Opportunity[];
  proposals: Proposal[];
  projects: Project[];
  courses: Course[];
  applications: Application[];
  centres: Centre[];
  docs: Doc[];
  notices: Notice[];
  complaints: Complaint[];
  audit: Audit[];
  enquiries: Enquiry[];
  themes: string[];
  talukas: string[];
  groups: string[];
  workflow: Record<string, boolean>;
}

export const ROLE_LABEL: Record<Role, string> = {
  company: "Company / CSR Donor",
  ngo: "NGO / Implementing Agency",
  institute: "Training Institute",
  student: "Student / Beneficiary",
  admin: "Portal Administrator",
};

export const ROLES: Role[] = ["company", "ngo", "institute", "student", "admin"];

export function isRole(value: string): value is Role {
  return ROLES.some((r) => r === value);
}
