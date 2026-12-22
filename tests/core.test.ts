import { describe, it, expect } from "vitest";
import crypto from "node:crypto";
import { evaluateMatch } from "@/lib/matching/engine";
import { calculateCommercialTotals, verifyWebhookSignature } from "@/lib/payments/gateway";
import { registerSchema } from "@/lib/validation/schemas";

describe("Aestra Jets Matching Engine", () => {
  it("identifies a verified match when all mandatory and aircraft criteria are met", () => {
    const result = evaluateMatch(
      {
        id: "p1",
        category: "captain",
        verificationStatus: "approved",
        availabilityStatus: "available",
        currentLocation: "Dubai, UAE",
        preferredRegions: ["Middle East"],
        preferredCountries: ["UAE"],
        totalFlightHours: 7500,
        picHours: 4500,
        totalExperienceYears: 15,
        aircraftRatings: [{ manufacturer: "Gulfstream", model: "G650", typeRatingCode: "G650ER", isCurrent: true }],
      },
      {
        professionalCategory: "captain",
        aircraftManufacturer: "Gulfstream",
        aircraftModel: "G650",
        assignmentLocation: "Dubai",
        startDate: "2027-01-10",
        endDate: "2027-01-15",
        minTotalHours: 5000,
        minPicHours: 2500,
      }
    );

    expect(result.mandatoryMet).toBe(true);
    expect(result.tier).toBe("verified_match");
    expect(result.score).toBeGreaterThanOrEqual(85);
  });

  it("never overrides expired mandatory documents or schedule conflicts even with high score", () => {
    const result = evaluateMatch(
      {
        id: "p2",
        category: "captain",
        verificationStatus: "approved",
        availabilityStatus: "available",
        currentLocation: "Dubai, UAE",
        preferredRegions: ["Middle East"],
        preferredCountries: ["UAE"],
        totalFlightHours: 9000,
        picHours: 6000,
        totalExperienceYears: 18,
        aircraftRatings: [{ manufacturer: "Gulfstream", model: "G650", typeRatingCode: "G650ER", isCurrent: true }],
        hasExpiredMandatoryDocument: true,
        hasActiveBookingOverlap: true,
      },
      {
        professionalCategory: "captain",
        aircraftManufacturer: "Gulfstream",
        aircraftModel: "G650",
        assignmentLocation: "Dubai",
        startDate: "2027-01-10",
        endDate: "2027-01-15",
      }
    );

    expect(result.mandatoryMet).toBe(false);
    expect(result.tier).not.toBe("verified_match");
    expect(result.missingMandatory.length).toBeGreaterThanOrEqual(2);
  });

  it("blocks unapproved profiles from receiving verified_match status", () => {
    const result = evaluateMatch(
      {
        id: "p3",
        category: "captain",
        verificationStatus: "submitted",
        availabilityStatus: "available",
        preferredRegions: [],
        preferredCountries: [],
        totalFlightHours: 6000,
        picHours: 3000,
        totalExperienceYears: 12,
        aircraftRatings: [{ manufacturer: "Bombardier", model: "Global 7500", isCurrent: true }],
      },
      {
        professionalCategory: "captain",
        aircraftManufacturer: "Bombardier",
        aircraftModel: "Global 7500",
        startDate: "2027-01-10",
        endDate: "2027-01-15",
      }
    );

    expect(result.mandatoryMet).toBe(false);
    expect(result.missingMandatory).toContain("Professional profile verification is not approved");
  });
});

describe("Commercial Calculations & Webhook Security", () => {
  it("computes percentage fee and tax totals accurately without rounding drift", () => {
    const totals = calculateCommercialTotals({
      agreedRate: 2000,
      feeType: "percentage",
      feeValue: 10,
      taxRatePct: 5,
    });
    expect(totals.platformFeeAmount).toBe(200);
    expect(totals.taxAmount).toBe(110);
    expect(totals.totalOperatorPayable).toBe(2310);
    expect(totals.professionalPayoutAmount).toBe(2000);
  });

  it("rejects tampered or missing webhook HMAC signatures", () => {
    const secret = "whsec_test_secret";
    const payload = JSON.stringify({ orderId: "dev_123", status: "succeeded" });
    const validSig = crypto.createHmac("sha256", secret).update(payload).digest("hex");

    expect(verifyWebhookSignature(payload, validSig, secret)).toBe(true);
    expect(verifyWebhookSignature(payload, "bad_sig", secret)).toBe(false);
    expect(verifyWebhookSignature(payload, null, secret)).toBe(false);
  });
});

describe("Registration Security Validation", () => {
  it("prevents users from self-registering as administrator roles", () => {
    const attempt = registerSchema.safeParse({
      email: "attacker@example.com",
      password: "Password123!",
      fullName: "Bad Actor",
      role: "super_admin",
    });
    expect(attempt.success).toBe(false);
  });
});
