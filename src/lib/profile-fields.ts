import type { Role } from "./types";

export interface ProfileField {
  key: string;
  label: string;
  /** Asked during registration; the rest are collected on profile completion. */
  reg: boolean;
  area?: boolean;
  numeric?: boolean;
}

const f = (key: string, label: string, reg = false, extra: Partial<ProfileField> = {}): ProfileField => ({
  key, label, reg, ...extra,
});

export const PROFILE_FIELDS: Record<Role, ProfileField[]> = {
  company: [
    f("designation", "Your designation", true),
    f("cin", "Company registration number (CIN)", true),
    f("sector", "Industry sector", true),
    f("address", "Registered address"),
    f("website", "Website"),
    f("focus", "CSR focus areas"),
    f("about", "About the company", false, { area: true }),
  ],
  ngo: [
    f("designation", "Your designation", true),
    f("registration", "Registration number", true),
    f("focus", "Focus areas", true),
    f("established", "Year established"),
    f("address", "Office address"),
    f("areas", "Talukas you work in"),
    f("capacity", "Largest project budget handled (₹)", false, { numeric: true }),
    f("team", "Team size", false, { numeric: true }),
    f("about", "About the organisation", false, { area: true }),
  ],
  institute: [
    f("designation", "Your designation", true),
    f("affiliation", "Affiliation / accreditation", true),
    f("specialisation", "Training specialisation", true),
    f("established", "Year established"),
    f("address", "Main address"),
    f("trainers", "Number of trainers", false, { numeric: true }),
    f("about", "About the institute", false, { area: true }),
  ],
  student: [
    f("age", "Age", true, { numeric: true }),
    f("education", "Highest education", true),
    f("village", "Village / town", true),
    f("interests", "Areas of interest"),
    f("language", "Preferred languages"),
    f("goal", "What do you want to achieve?", false, { area: true }),
  ],
  admin: [f("designation", "Designation")],
};

export const ORG_LABEL: Record<Role, string> = {
  company: "Company name",
  ngo: "Organisation name",
  institute: "Institute name",
  student: "",
  admin: "Organisation",
};
