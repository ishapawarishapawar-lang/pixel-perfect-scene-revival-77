import type {
  Application,
  Course,
  Doc,
  Opportunity,
  Project,
  Proposal,
  Role,
  State,
  User,
  Verification,
} from "./types";

// All organisations, people and figures below are fictional sample records for demonstration.
const DEMO_PASSWORD = "Demo@123";

function user(
  id: string,
  role: Role,
  name: string,
  orgName: string,
  email: string,
  mobile: string,
  taluka: string,
  verification: Verification,
  joined: string,
  profile: Record<string, string>,
): User {
  return {
    id,
    role,
    name,
    orgName,
    email,
    mobile,
    password: DEMO_PASSWORD,
    taluka,
    verification,
    verificationNote: "",
    active: true,
    joined,
    profileComplete: true,
    profile,
    prefs: { email: true, sms: false, inApp: true },
  };
}

const users: User[] = [
  user("u-company", "company", "Rajesh Deshmukh", "Girna Valley Industries Ltd", "csr@girnavalley.example", "9822011001", "Jalgaon", "Verified", "2026-08-04", {
    designation: "Head – CSR & Sustainability",
    cin: "U24100MH2008PLC000001 (sample)",
    sector: "Manufacturing",
    address: "Plot 14, MIDC Industrial Area, Jalgaon 425003",
    website: "www.girnavalley.example",
    focus: "Digital Literacy, Education",
    about: "A mid-sized manufacturing company supporting education and digital skills programmes across Jalgaon district.",
  }),
  user("u-company-2", "company", "Anjali Marathe", "Suvarna Agro Foods Pvt Ltd", "csr@suvarnaagro.example", "9822011002", "Bhusawal", "Verified", "2026-08-19", {
    designation: "CSR Manager", cin: "Sample CIN", sector: "Food Processing", address: "Station Road, Bhusawal 425201", website: "www.suvarnaagro.example", focus: "Employability, Education", about: "Food processing company funding employability programmes for rural youth.",
  }),
  user("u-company-3", "company", "Nikhil Wani", "Tapti Polymers Ltd", "csr@taptipolymers.example", "9822011003", "Chalisgaon", "Pending", "2026-12-10", {
    designation: "Company Secretary", cin: "Sample CIN", sector: "Plastics", address: "Dhule Road, Chalisgaon 424101", website: "www.taptipolymers.example", focus: "IT Skills", about: "Polymer products manufacturer starting its first CSR programme.",
  }),
  user("u-company-4", "company", "Farah Khan", "Khandesh Textiles Co.", "csr@khandeshtextiles.example", "9822011004", "Amalner", "Needs Clarification", "2026-11-22", {
    designation: "HR & CSR Lead", cin: "Sample CIN", sector: "Textiles", address: "Mill Compound, Amalner 425401", website: "www.khandeshtextiles.example", focus: "Education", about: "Textile unit supporting girls' education.",
  }),
  user("u-ngo", "ngo", "Sunita Pawar", "Ujjwal Khandesh Foundation", "contact@ujjwalkhandesh.example", "9765022001", "Jalgaon", "Verified", "2026-08-11", {
    designation: "Programme Director",
    registration: "MH/2014/0000123 (sample)",
    established: "2014",
    address: "Ring Road, Jalgaon 425001",
    focus: "Digital Literacy, Education, IT Skills",
    areas: "Jalgaon, Bhusawal, Erandol, Dharangaon",
    capacity: "2500000",
    team: "18",
    about: "A community organisation running digital literacy and after-school learning centres in rural Jalgaon.",
  }),
  user("u-ngo-2", "ngo", "Prakash Bari", "Pragati Gramin Vikas Sanstha", "office@pragatigramin.example", "9765022002", "Chopda", "Verified", "2026-09-02", {
    designation: "Secretary", registration: "Sample registration", established: "2009", address: "Main Road, Chopda 425107", focus: "Employability, Education", areas: "Chopda, Yawal, Raver", capacity: "1800000", team: "11", about: "Rural development organisation focused on youth livelihoods.",
  }),
  user("u-ngo-3", "ngo", "Lata Nemade", "Sakhi Shikshan Trust", "hello@sakhishikshan.example", "9765022003", "Pachora", "Pending", "2026-12-05", {
    designation: "Managing Trustee", registration: "Sample registration", established: "2017", address: "Bhadgaon Road, Pachora 424201", focus: "Education, Digital Literacy", areas: "Pachora, Bhadgaon", capacity: "900000", team: "7", about: "Trust working on girls' education and digital access.",
  }),
  user("u-ngo-4", "ngo", "Amol Tadvi", "Navdisha Youth Collective", "team@navdisha.example", "9765022004", "Raver", "Needs Clarification", "2026-11-28", {
    designation: "Coordinator", registration: "Sample registration", established: "2020", address: "Savda Road, Raver 425508", focus: "IT Skills, Employability", areas: "Raver, Muktainagar", capacity: "600000", team: "5", about: "Youth-led collective offering career guidance.",
  }),
  user("u-institute", "institute", "Vivek Joshi", "Saksham Computer Academy", "admissions@sakshamacademy.example", "9890033001", "Jalgaon", "Verified", "2026-08-15", {
    designation: "Centre Director",
    affiliation: "Sample skill-council affiliation",
    established: "2011",
    address: "Navi Peth, Jalgaon 425001",
    specialisation: "Computer basics, office tools, web skills",
    trainers: "9",
    about: "A training institute offering free and subsidised computer courses for students and job seekers.",
  }),
  user("u-institute-2", "institute", "Deepa Kolhe", "Udaan Skill Development Centre", "info@udaanskills.example", "9890033002", "Bhusawal", "Verified", "2026-09-09", {
    designation: "Principal", affiliation: "Sample affiliation", established: "2015", address: "Jamner Road, Bhusawal 425201", specialisation: "Spoken English, retail, soft skills", trainers: "6", about: "Skill centre preparing youth for entry-level jobs.",
  }),
  user("u-institute-3", "institute", "Sameer Attar", "Vidya IT Training Institute", "contact@vidyait.example", "9890033003", "Amalner", "Pending", "2026-12-12", {
    designation: "Owner", affiliation: "Sample affiliation", established: "2019", address: "Subhash Chowk, Amalner 425401", specialisation: "Programming, data entry", trainers: "4", about: "IT institute offering programming foundations.",
  }),
  user("u-student", "student", "Aarav Patil", "", "aarav.patil@student.example", "9404044001", "Jalgaon", "Verified", "2026-10-01", {
    age: "19",
    education: "12th pass (Science)",
    village: "Mehrun, Jalgaon",
    interests: "Digital Literacy, IT Skills",
    language: "Marathi, Hindi",
    goal: "Learn computer skills to get an office job.",
  }),
  user("u-student-2", "student", "Sneha Chaudhari", "", "sneha.c@student.example", "9404044002", "Bhusawal", "Verified", "2026-10-06", { age: "21", education: "B.A. second year", village: "Bhusawal", interests: "Employability", language: "Marathi, English", goal: "Improve spoken English." }),
  user("u-student-3", "student", "Rohit Mahajan", "", "rohit.m@student.example", "9404044003", "Erandol", "Verified", "2026-10-14", { age: "18", education: "12th pass (Commerce)", village: "Erandol", interests: "IT Skills", language: "Marathi", goal: "Learn accounting software." }),
  user("u-student-4", "student", "Pooja Borse", "", "pooja.b@student.example", "9404044004", "Jalgaon", "Verified", "2026-11-02", { age: "20", education: "Diploma first year", village: "Pimprala, Jalgaon", interests: "Digital Literacy", language: "Marathi, Hindi", goal: "Become a data entry operator." }),
  user("u-student-5", "student", "Imran Shaikh", "", "imran.s@student.example", "9404044005", "Chalisgaon", "Verified", "2026-11-18", { age: "22", education: "B.Com graduate", village: "Chalisgaon", interests: "Employability, IT Skills", language: "Hindi, Marathi", goal: "Find work in retail or banking." }),
  user("u-student-6", "student", "Kavita Sonawane", "", "kavita.s@student.example", "9404044006", "Dharangaon", "Verified", "2026-12-01", { age: "17", education: "11th (Arts)", village: "Dharangaon", interests: "Education, Digital Literacy", language: "Marathi", goal: "Learn to use a computer for studies." }),
  user("u-admin", "admin", "Meera Kulkarni", "CSR Connected Portal", "admin@csrconnected.example", "9423055001", "Jalgaon", "Verified", "2026-07-20", { designation: "District Portal Administrator" }),
];

function opp(
  id: string,
  title: string,
  companyId: string,
  location: string,
  taluka: string,
  theme: string,
  beneficiaryGroup: string,
  budgetMin: number,
  budgetMax: number,
  duration: string,
  deadline: string,
  status: Opportunity["status"],
  eligibility: string,
  description: string,
  created: string,
): Opportunity {
  const company = users.find((u) => u.id === companyId);
  return {
    id, title, companyId, companyName: company?.orgName ?? "", location, taluka, theme, beneficiaryGroup,
    budgetMin, budgetMax, duration, deadline, eligibility, description, status, moderation: "Approved", created,
  };
}

const opportunities: Opportunity[] = [
  opp("opp-1", "Smart Classroom Support for Zilla Parishad Schools", "u-company", "Erandol", "Erandol", "Education", "School Students", 1200000, 1800000, "12 months", "2026-11-30", "Closed",
    "Registered organisations with at least 3 years of school-education work in Jalgaon district.",
    "Equip ten Zilla Parishad schools with digital classrooms, teacher training and a year of learning support.", "2026-09-05"),
  opp("opp-2", "Rural Youth Employability Bootcamps", "u-company-2", "Bhusawal", "Bhusawal", "Employability", "Rural Youth", 800000, 1200000, "9 months", "2027-02-28", "Open",
    "Organisations with experience in placement-linked training and employer tie-ups.",
    "Run short employability bootcamps covering interview skills, workplace English and job-readiness for 300 rural youth.", "2026-11-12"),
  opp("opp-3", "Digital Library Corners in Girls' Schools", "u-company", "Dharangaon", "Dharangaon", "Education", "Women & Girls", 500000, 900000, "8 months", "2027-03-15", "Open",
    "Registered trusts or societies working on girls' education; prior school partnerships preferred.",
    "Set up tablet-based digital library corners in six girls' schools with reading programmes and librarian training.", "2026-11-25"),
  opp("opp-4", "Basic IT Skills for Women's Self-Help Groups", "u-company-2", "Yawal", "Yawal", "IT Skills", "Women & Girls", 400000, 700000, "6 months", "2027-02-10", "Open",
    "Organisations with existing links to self-help groups in Yawal or Raver talukas.",
    "Train 200 self-help group members in smartphone use, digital payments awareness and basic record keeping.", "2026-12-02"),
  opp("opp-5", "After-School Learning Centres", "u-company", "Jalgaon", "Jalgaon", "Education", "First-generation Learners", 900000, 1400000, "12 months", "2027-04-05", "Open",
    "Organisations able to run community learning centres with trained facilitators.",
    "Operate five after-school centres offering foundational literacy, numeracy and homework support.", "2026-12-08"),
  opp("opp-6", "Coding Foundations for Secondary Students", "u-company-2", "Chalisgaon", "Chalisgaon", "IT Skills", "School Students", 600000, 1000000, "10 months", "2027-03-31", "Open",
    "Organisations with qualified computer trainers and school permissions.",
    "Introduce block-based and beginner programming to 400 students of classes 8 to 10.", "2026-12-15"),
  opp("opp-7", "Career Guidance Camps for Class 10 and 12", "u-company", "Pachora", "Pachora", "Employability", "School Students", 250000, 450000, "4 months", "2026-12-10", "Closed",
    "Organisations with trained career counsellors.",
    "Conduct career guidance camps and aptitude sessions in twenty schools.", "2026-10-20"),
  opp("opp-8", "Digital Literacy for Persons with Disabilities", "u-company-2", "Jalgaon", "Jalgaon", "Digital Literacy", "Persons with Disabilities", 700000, 1100000, "9 months", "2027-05-20", "Open",
    "Organisations with accessibility expertise and assistive-technology trainers.",
    "Deliver accessible digital literacy training using screen readers and adapted devices for 150 learners.", "2026-12-20"),
  opp("opp-9", "Community Computer Lab Upgrade", "u-company", "Jamner", "Jamner", "Digital Literacy", "Rural Youth", 300000, 500000, "5 months", "2027-04-25", "Draft",
    "To be confirmed.", "Upgrade an existing community computer lab and run evening digital literacy batches.", "2026-12-22"),
];

function proposal(
  id: string,
  opportunityId: string,
  ngoId: string,
  title: string,
  budget: number,
  status: Proposal["status"],
  submittedOn: string,
  location: string,
  note = "",
): Proposal {
  const ngo = users.find((u) => u.id === ngoId);
  return {
    id, opportunityId, ngoId, ngoName: ngo?.orgName ?? "", title,
    problem: "Many learners in the target villages have little or no access to quality learning resources or digital devices.",
    objectives: "Improve foundational learning and digital confidence for the target group within the project period.",
    activities: "Community mobilisation, baseline assessment, weekly facilitated sessions, teacher or trainer coaching and end-line assessment.",
    beneficiaries: "Approximately 300 direct beneficiaries, at least 50% girls and women.",
    location, timeline: "Month 1 mobilisation, months 2–8 delivery, final month assessment and reporting.",
    budget, outcomes: "80% of participants show measurable improvement against the baseline assessment.",
    monitoring: "Monthly progress reports, attendance records and quarterly review meetings with the company.",
    status, submittedOn, note, response: "",
  };
}

const proposals: Proposal[] = [
  proposal("prop-1", "opp-1", "u-ngo", "Digital Classrooms for Ten ZP Schools in Erandol", 1650000, "Selected", "2026-10-18", "Erandol", "Strong school relationships and a clear monitoring plan."),
  proposal("prop-2", "opp-1", "u-ngo-2", "Smart Learning Rooms – Erandol Cluster", 1780000, "Not Selected", "2026-10-25", "Erandol", "Budget was higher with fewer schools covered."),
  proposal("prop-3", "opp-3", "u-ngo", "Kishori Digital Library Corners", 820000, "Under Review", "2026-12-12", "Dharangaon"),
  proposal("prop-4", "opp-3", "u-ngo-3", "Reading Rooms for Girls – Dharangaon", 760000, "Shortlisted", "2026-12-14", "Dharangaon", "Good community reach; awaiting verification outcome."),
  proposal("prop-5", "opp-5", "u-ngo-2", "Shiksha Mitra After-School Centres", 1250000, "Submitted", "2026-12-21", "Jalgaon"),
  proposal("prop-6", "opp-2", "u-ngo-2", "Rozgar Ready Bootcamps", 1050000, "Clarification Requested", "2026-12-06", "Bhusawal", "Please share the list of employer partners and placement targets."),
  proposal("prop-7", "opp-5", "u-ngo", "Neighbourhood Learning Hubs", 1180000, "Draft", "", "Jalgaon"),
];

const projects: Project[] = [
  {
    id: "proj-1",
    proposalId: "prop-1",
    opportunityId: "opp-1",
    title: "Digital Classrooms for Ten ZP Schools in Erandol",
    description: "Ten Zilla Parishad schools receive a digital classroom, teacher coaching and a year of learning support. Progress and reported figures are tracked here for coordination only.",
    companyId: "u-company",
    companyName: "Girna Valley Industries Ltd",
    ngoId: "u-ngo",
    ngoName: "Ujjwal Khandesh Foundation",
    location: "Erandol",
    taluka: "Erandol",
    start: "2026-12-01",
    end: "2027-11-30",
    status: "Active",
    target: 1200,
    enrolled: 430,
    women: 212,
    youth: 0,
    approvedBudget: 1650000,
    released: 600000,
    milestones: [
      { id: "ms-1", title: "School selection and agreements", due: "2026-12-15", status: "Completed" },
      { id: "ms-2", title: "Baseline learning assessment", due: "2027-01-15", status: "In Progress" },
      { id: "ms-3", title: "Classroom equipment installed in 10 schools", due: "2027-02-28", status: "Not Started" },
      { id: "ms-4", title: "Teacher training completed", due: "2027-04-15", status: "Not Started" },
      { id: "ms-5", title: "End-line assessment and final report", due: "2027-11-15", status: "Not Started" },
    ],
    reports: [
      { id: "rep-1", date: "2026-12-20", period: "December 2026", summary: "Agreements signed with all ten schools. Baseline assessment tools finalised and four schools assessed.", reached: 430, challenges: "Two schools need electrical repairs before installation.", nextPlan: "Complete the baseline in the remaining six schools and begin equipment installation.", status: "Reviewed", reviewNote: "Noted. Please share the repair estimate.", version: 1 },
    ],
    expenses: [
      { id: "exp-1", date: "2026-12-10", head: "Programme staff", amount: 120000, note: "Project coordinator and two field facilitators", status: "Accepted" },
      { id: "exp-2", date: "2026-12-16", head: "Assessment materials", amount: 45000, note: "Printed baseline tools", status: "Accepted" },
      { id: "exp-3", date: "2026-12-22", head: "Equipment advance", amount: 210000, note: "Advance for projectors and screens", status: "Under Review" },
    ],
    messages: [
      { id: "msg-1", date: "2026-12-02T09:30:00.000Z", from: "Rajesh Deshmukh", role: "company", text: "Welcome aboard. Please share the school list and visit schedule." },
      { id: "msg-2", date: "2026-12-03T11:10:00.000Z", from: "Sunita Pawar", role: "ngo", text: "School list uploaded in the December report. Visits begin next week." },
    ],
    closureNote: "",
  },
];

function course(
  id: string,
  name: string,
  instituteId: string,
  centre: string,
  taluka: string,
  category: string,
  duration: string,
  language: string,
  seats: number,
  fee: Course["fee"],
  feeNote: string,
  schedule: string,
  startDate: string,
  deadline: string,
  eligibility: string,
  description: string,
  published = true,
): Course {
  const inst = users.find((u) => u.id === instituteId);
  return {
    id, name, instituteId, instituteName: inst?.orgName ?? "", centre, location: taluka, taluka, category,
    duration, language, eligibility, seats, fee, feeNote, schedule, startDate, deadline, description,
    published, moderation: "Approved",
  };
}

const courses: Course[] = [
  course("crs-1", "MS Office and Internet Essentials", "u-institute", "Navi Peth Centre", "Jalgaon", "Digital Literacy", "8 weeks", "Marathi, Hindi", 40, "Free", "Fully sponsored under a CSR programme (sample).", "Mon–Fri, 10:00–12:00", "2027-02-01", "2027-01-20", "10th pass, age 16–30, resident of Jalgaon district.", "Word, Excel, PowerPoint, email and safe internet use with hands-on practice."),
  course("crs-2", "Tally and GST Basics", "u-institute", "Navi Peth Centre", "Jalgaon", "IT Skills", "10 weeks", "Marathi", 30, "Subsidised", "₹500 registration; remaining fee sponsored (sample).", "Mon–Sat, 14:00–16:00", "2027-02-15", "2027-02-05", "12th pass (any stream).", "Accounting fundamentals, vouchers, GST entries and reports."),
  course("crs-3", "Web Design Foundations", "u-institute", "Mehrun Centre", "Jalgaon", "IT Skills", "12 weeks", "English, Marathi", 25, "Subsidised", "₹750 registration; remaining fee sponsored (sample).", "Tue, Thu, Sat, 16:00–18:00", "2027-03-01", "2027-02-18", "12th pass with basic computer knowledge.", "HTML, CSS and building a simple personal website."),
  course("crs-4", "Spoken English and Workplace Communication", "u-institute-2", "Jamner Road Centre", "Bhusawal", "Employability", "6 weeks", "English, Marathi", 35, "Free", "Fully sponsored (sample).", "Mon–Fri, 08:00–09:30", "2027-01-25", "2027-01-15", "10th pass, age 18–28.", "Everyday English, interview practice and workplace etiquette."),
  course("crs-5", "Retail Sales Associate Readiness", "u-institute-2", "Jamner Road Centre", "Bhusawal", "Employability", "8 weeks", "Marathi, Hindi", 30, "Free", "Fully sponsored (sample).", "Mon–Fri, 11:00–13:00", "2027-02-08", "2027-01-30", "10th pass, age 18–30.", "Customer service, billing basics and store operations with mock interviews."),
  course("crs-6", "Data Entry and Typing Skills", "u-institute", "Navi Peth Centre", "Jalgaon", "Digital Literacy", "6 weeks", "Marathi", 40, "Free", "Fully sponsored (sample).", "Mon–Fri, 12:30–14:00", "2026-12-07", "2026-11-28", "10th pass.", "English and Marathi typing, data entry accuracy and spreadsheets."),
  course("crs-7", "Programming Basics with Python", "u-institute-3", "Subhash Chowk Centre", "Amalner", "IT Skills", "12 weeks", "English, Marathi", 20, "Subsidised", "₹1,000 registration; remaining fee sponsored (sample).", "Sat–Sun, 10:00–13:00", "2027-03-06", "2027-02-25", "12th pass (Science or Commerce).", "Logic building, Python fundamentals and small projects."),
  course("crs-8", "Smartphone and Digital Payments Awareness", "u-institute-2", "Jamner Road Centre", "Bhusawal", "Digital Literacy", "2 weeks", "Marathi", 50, "Free", "Fully sponsored (sample).", "Mon–Fri, 15:00–16:30", "2027-01-18", "2027-01-10", "Open to all adults.", "Using a smartphone safely, online forms and digital payment awareness.", false),
];

function application(
  id: string,
  ref: string,
  courseId: string,
  studentId: string,
  date: string,
  status: Application["status"],
  extra: Partial<Application> = {},
): Application {
  const s = users.find((u) => u.id === studentId);
  return {
    id, ref, courseId, studentId, studentName: s?.name ?? "", date, status, note: "",
    statement: "I want to build skills that help me find stable work close to home.",
    infoResponse: "", enrolled: false, attendance: [], score: null, completion: "Not Started", ...extra,
  };
}

const attendanceDec = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15", "2026-12-16"];

const applications: Application[] = [
  application("app-1", "JAL-APP-2026-10421", "crs-6", "u-student", "2026-11-20", "Selected", {
    enrolled: true, completion: "In Progress", score: 72,
    attendance: attendanceDec.map((date, i) => ({ date, present: i !== 3 })),
  }),
  application("app-2", "JAL-APP-2026-10456", "crs-6", "u-student-4", "2026-11-22", "Selected", {
    enrolled: true, completion: "In Progress", score: 81,
    attendance: attendanceDec.map((date, i) => ({ date, present: i !== 1 && i !== 6 })),
  }),
  application("app-3", "JAL-APP-2026-10502", "crs-6", "u-student-3", "2026-11-24", "Selected", {
    enrolled: true, completion: "In Progress", score: null,
    attendance: attendanceDec.map((date) => ({ date, present: true })),
  }),
  application("app-4", "JAL-APP-2026-11873", "crs-2", "u-student-3", "2026-12-18", "Under Review"),
  application("app-5", "JAL-APP-2026-11902", "crs-4", "u-student-2", "2026-12-19", "Submitted"),
  application("app-6", "JAL-APP-2026-11955", "crs-1", "u-student-6", "2026-12-20", "More Information Required", { note: "Please confirm your 10th standard pass year." }),
  application("app-7", "JAL-APP-2026-11987", "crs-5", "u-student-5", "2026-12-21", "Waitlisted", { note: "The batch is full; you are on the waiting list." }),
  application("app-8", "JAL-APP-2026-12011", "crs-1", "u-student-4", "2026-12-23", "Submitted"),
];

const ORG_DOCS: Record<string, string[]> = {
  company: ["Certificate of Incorporation", "CSR Policy Document", "Authorised Signatory Letter"],
  ngo: ["Registration Certificate", "12A Certificate", "80G Certificate", "CSR-1 Registration", "Audited Accounts (last 3 years)", "Governing Body List"],
  institute: ["Institute Registration", "Affiliation / Accreditation Letter", "Trainer Qualification Summary", "Centre Infrastructure Details"],
};

export function docNamesFor(role: Role): string[] {
  return ORG_DOCS[role] ?? [];
}

const docs: Doc[] = users.flatMap((u) =>
  docNamesFor(u.role).map((name, i): Doc => {
    const verified = u.verification === "Verified";
    const partial = u.verification === "Needs Clarification" && i === 1;
    const missing = u.verification === "Pending" && i >= 2;
    return {
      id: `doc-${u.id}-${i}`,
      ownerId: u.id,
      name,
      status: missing ? "Not Uploaded" : partial ? "Needs Clarification" : verified ? "Verified" : "Uploaded",
      fileName: missing ? "" : `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-sample.pdf`,
      uploadedOn: missing ? "" : u.joined,
      note: partial ? "The document appears to be out of date. Please upload the current version." : "",
    };
  }),
);

export const SEED: State = {
  hydrated: false,
  sessionUserId: null,
  users,
  opportunities,
  proposals,
  projects,
  courses,
  applications,
  centres: [
    { id: "cen-1", instituteId: "u-institute", name: "Navi Peth Centre", address: "2nd Floor, Navi Peth, Jalgaon 425001", taluka: "Jalgaon", capacity: 60 },
    { id: "cen-2", instituteId: "u-institute", name: "Mehrun Centre", address: "Near Mehrun Lake Road, Jalgaon 425003", taluka: "Jalgaon", capacity: 30 },
    { id: "cen-3", instituteId: "u-institute-2", name: "Jamner Road Centre", address: "Jamner Road, Bhusawal 425201", taluka: "Bhusawal", capacity: 50 },
    { id: "cen-4", instituteId: "u-institute-3", name: "Subhash Chowk Centre", address: "Subhash Chowk, Amalner 425401", taluka: "Amalner", capacity: 25 },
  ],
  docs,
  notices: [
    { id: "n-1", userId: "u-company", title: "New proposal received", body: "Pragati Gramin Vikas Sanstha submitted a proposal for After-School Learning Centres.", date: "2026-12-21", read: false, view: "proposals" },
    { id: "n-2", userId: "u-company", title: "Expenditure reported", body: "Ujjwal Khandesh Foundation reported an equipment advance for review.", date: "2026-12-22", read: false, view: "finance" },
    { id: "n-3", userId: "u-company", title: "Progress report submitted", body: "December 2026 report is available for the Erandol digital classrooms project.", date: "2026-12-20", read: true, view: "reports" },
    { id: "n-4", userId: "u-ngo", title: "Proposal under review", body: "Your proposal Kishori Digital Library Corners is now under review.", date: "2026-12-16", read: false, view: "status" },
    { id: "n-5", userId: "u-ngo", title: "Report reviewed", body: "Girna Valley Industries reviewed your December 2026 progress report.", date: "2026-12-23", read: false, view: "reports" },
    { id: "n-6", userId: "u-institute", title: "New course application", body: "Pooja Borse applied for MS Office and Internet Essentials.", date: "2026-12-23", read: false, view: "applications" },
    { id: "n-7", userId: "u-institute", title: "Application awaiting review", body: "Rohit Mahajan's application for Tally and GST Basics is under review.", date: "2026-12-18", read: true, view: "applications" },
    { id: "n-8", userId: "u-student", title: "You are enrolled", body: "You are enrolled in Data Entry and Typing Skills. Classes run Mon–Fri, 12:30–14:00.", date: "2026-12-01", read: false, view: "enrolment" },
    { id: "n-9", userId: "u-admin", title: "Verification pending", body: "Tapti Polymers Ltd is waiting for organisation verification.", date: "2026-12-10", read: false, view: "verification" },
    { id: "n-10", userId: "u-admin", title: "New complaint", body: "A student raised an issue about a course schedule.", date: "2026-12-19", read: false, view: "complaints" },
  ],
  complaints: [
    { id: "cmp-1", fromId: "u-student-2", fromName: "Sneha Chaudhari", role: "student", subject: "Course timing clash", detail: "The Spoken English batch timing clashes with my college lectures. Is an evening batch possible?", status: "Open", date: "2026-12-19", response: "" },
    { id: "cmp-2", fromId: "u-ngo-4", fromName: "Navdisha Youth Collective", role: "ngo", subject: "Unable to see verification remarks", detail: "We were asked for clarification but cannot find which document is affected.", status: "In Progress", date: "2026-12-14", response: "We are checking with the reviewer and will update the remarks." },
    { id: "cmp-3", fromId: "u-company-4", fromName: "Khandesh Textiles Co.", role: "company", subject: "Change of CSR contact person", detail: "Our CSR contact has changed. Please advise how to update the profile.", status: "Resolved", date: "2026-12-03", response: "You can edit the contact details from Company Profile." },
  ],
  audit: [
    { id: "log-1", date: "2026-12-23T10:05:00.000Z", actor: "Rajesh Deshmukh (Company)", action: "Reviewed progress report for Digital Classrooms for Ten ZP Schools in Erandol" },
    { id: "log-2", date: "2026-12-22T15:40:00.000Z", actor: "Sunita Pawar (NGO)", action: "Reported expenditure: Equipment advance" },
    { id: "log-3", date: "2026-12-21T12:15:00.000Z", actor: "Prakash Bari (NGO)", action: "Submitted proposal Shiksha Mitra After-School Centres" },
    { id: "log-4", date: "2026-12-20T09:00:00.000Z", actor: "Meera Kulkarni (Admin)", action: "Approved listing Digital Literacy for Persons with Disabilities" },
    { id: "log-5", date: "2026-12-14T16:20:00.000Z", actor: "Meera Kulkarni (Admin)", action: "Marked Navdisha Youth Collective as Needs Clarification" },
    { id: "log-6", date: "2026-12-12T11:30:00.000Z", actor: "Sameer Attar (Institute)", action: "Registered Vidya IT Training Institute" },
  ],
  enquiries: [],
  themes: ["Education", "Digital Literacy", "IT Skills", "Employability"],
  talukas: ["Jalgaon", "Bhusawal", "Amalner", "Chalisgaon", "Chopda", "Pachora", "Jamner", "Raver", "Yawal", "Erandol", "Dharangaon", "Parola", "Bhadgaon", "Muktainagar", "Bodwad"],
  groups: ["School Students", "Rural Youth", "Women & Girls", "First-generation Learners", "Persons with Disabilities"],
  workflow: {},
};
