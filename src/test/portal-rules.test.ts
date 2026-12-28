import { describe, expect, it } from "vitest";
import { financeSummary } from "@/lib/finance";
import { groupIN, inrShort } from "@/lib/format";
import { isEmail, isMobile, passwordIssue } from "@/lib/validation";

describe("financial tracking keeps reported, under-review and accepted figures separate", () => {
  const s = financeSummary({
    approvedBudget: 1650000,
    released: 600000,
    expenses: [
      { id: "a", date: "", head: "", note: "", amount: 120000, status: "Accepted" },
      { id: "b", date: "", head: "", note: "", amount: 45000, status: "Accepted" },
      { id: "c", date: "", head: "", note: "", amount: 210000, status: "Under Review" },
      { id: "d", date: "", head: "", note: "", amount: 10000, status: "Queried" },
    ],
  });
  it("reports every entry the implementer submitted", () => expect(s.reported).toBe(385000));
  it("counts only accepted entries as accepted by the company", () => expect(s.accepted).toBe(165000));
  it("keeps under-review amounts apart", () => expect(s.underReview).toBe(210000));
  it("unspent balance is released minus reported", () => expect(s.unspent).toBe(215000));
});

describe("registration validation", () => {
  it("accepts a 10-digit Indian mobile number and rejects others", () => {
    expect(isMobile("9822011001")).toBe(true);
    expect(isMobile("1234567890")).toBe(false);
    expect(isMobile("98220110")).toBe(false);
  });
  it("checks email format", () => {
    expect(isEmail("csr@girnavalley.example")).toBe(true);
    expect(isEmail("csr@girnavalley")).toBe(false);
  });
  it("requires 8+ characters with a letter and a number", () => {
    expect(passwordIssue("short1")).not.toBe("");
    expect(passwordIssue("onlyletters")).not.toBe("");
    expect(passwordIssue("Demo@123")).toBe("");
  });
});

describe("rupee formatting", () => {
  it("uses Indian digit grouping", () => expect(groupIN(1650000)).toBe("16,50,000"));
  it("shortens to lakh", () => expect(inrShort(1250000)).toBe("₹12.5 lakh"));
});
