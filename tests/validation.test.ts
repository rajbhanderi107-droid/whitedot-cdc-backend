import { describe, expect, it } from "vitest";
import { calculatorSubmissionSchema, inquirySchema, loginSchema, quoteRequestSchema } from "../src/validators/schemas.js";

describe("request validation", () => {
  it("accepts a valid admin login body", () => {
    expect(loginSchema.safeParse({ email: "admin@whitedot.local", password: "ChangeMe123!" }).success).toBe(true);
  });

  it("rejects invalid inquiry email", () => {
    const result = inquirySchema.safeParse({
      name: "Buyer",
      email: "not-email",
      inquiryType: "LIMEX",
      message: "Need pricing",
    });
    expect(result.success).toBe(false);
  });

  it("accepts quote request material requirements", () => {
    const result = quoteRequestSchema.safeParse({
      contactPerson: "Procurement Head",
      email: "buyer@example.com",
      productCategory: "Injection Mould",
      monthlyQuantity: 1200,
      foodContactRequired: false,
    });
    expect(result.success).toBe(true);
  });

  it("rejects calculator replacement above 100 percent", () => {
    const result = calculatorSubmissionSchema.safeParse({
      contactPerson: "Buyer",
      email: "buyer@example.com",
      plasticType: "PP",
      currentQuantity: 1000,
      limexReplacementPercentage: 125,
    });
    expect(result.success).toBe(false);
  });
});
