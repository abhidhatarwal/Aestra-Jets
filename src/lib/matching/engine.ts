import type { MatchResult, MatchBreakdown } from "@/types";

export interface MatchingWeights {
  aircraftQualification: number;
  availability: number;
  experience: number;
  location: number;
  otherRequirements: number;
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  aircraftQualification: 30,
  availability: 25,
  experience: 20,
  location: 10,
  otherRequirements: 15,
};

export interface CandidateProfileForMatch {
  id: string;
  category: string;
  verificationStatus: string;
  availabilityStatus: string;
  availableFromDate?: string | null;
  currentLocation?: string | null;
  preferredRegions: string[];
  preferredCountries: string[];
  totalFlightHours: number;
  picHours: number;
  totalExperienceYears: number;
  aircraftRatings: Array<{
    manufacturer: string;
    model: string;
    typeRatingCode?: string | null;
    isCurrent: boolean;
  }>;
  hasActiveBookingOverlap?: boolean;
  hasExpiredMandatoryDocument?: boolean;
  licenceCountries?: string[];
  jurisdictionMatch?: boolean;
}

export interface RequirementForMatch {
  professionalCategory: string;
  aircraftManufacturer?: string | null;
  aircraftModel?: string | null;
  requiredTypeRating?: string | null;
  assignmentLocation?: string | null;
  country?: string | null;
  region?: string | null;
  startDate: string;
  endDate: string;
  minTotalHours?: number | null;
  minPicHours?: number | null;
  jurisdiction?: string | null;
  licenceRequirements?: string | null;
}

function normalize(val?: string | null): string {
  return (val || "").trim().toLowerCase();
}

/**
 * Transparent, explainable crew matching engine.
 * IMPORTANT: A high match score NEVER overrides mandatory qualification or safety checks.
 * Final operational suitability must always be confirmed by authorised operator personnel.
 */
export function evaluateMatch(
  candidate: CandidateProfileForMatch,
  requirement: RequirementForMatch,
  weightsInput?: Partial<MatchingWeights>
): MatchResult {
  const weights: MatchingWeights = {
    ...DEFAULT_MATCHING_WEIGHTS,
    ...weightsInput,
  };
  const totalWeight =
    weights.aircraftQualification +
    weights.availability +
    weights.experience +
    weights.location +
    weights.otherRequirements;
  const scale = totalWeight > 0 ? 100 / totalWeight : 1;

  const missingMandatory: string[] = [];
  const explanation: string[] = [];

  // Mandatory safety & category checks (cannot be overridden by score)
  const reqCat = normalize(requirement.professionalCategory);
  const candCat = normalize(candidate.category);
  const categoryMatch =
    reqCat === candCat ||
    (reqCat === "cabin_crew" && candCat === "senior_cabin_crew") ||
    (reqCat === "first_officer" && candCat === "captain");

  if (!categoryMatch) {
    missingMandatory.push(`Required role: ${requirement.professionalCategory}`);
  } else {
    explanation.push(`Role compatible (${candidate.category})`);
  }

  if (candidate.verificationStatus !== "approved") {
    missingMandatory.push("Professional profile verification is not approved");
  }

  if (candidate.hasExpiredMandatoryDocument) {
    missingMandatory.push("One or more mandatory credentials are expired");
  }

  if (candidate.hasActiveBookingOverlap) {
    missingMandatory.push("Confirmed assignment conflict overlaps requested dates");
  }

  // 1. Aircraft qualification match
  const reqModel = normalize(requirement.aircraftModel);
  const reqMfg = normalize(requirement.aircraftManufacturer);
  const reqRating = normalize(requirement.requiredTypeRating);
  const isPilotCategory = ["captain", "first_officer", "second_officer", "flight_instructor"].includes(reqCat);

  let aircraftRatio = 0;
  if (!reqModel && !reqRating) {
    aircraftRatio = 1;
    explanation.push("No specific aircraft type restriction stated");
  } else {
    const exactCurrent = candidate.aircraftRatings.find((r) => {
      const m = normalize(r.model);
      const g = normalize(r.manufacturer);
      const code = normalize(r.typeRatingCode);
      const matchesModel =
        (reqModel && (m.includes(reqModel) || reqModel.includes(m))) ||
        (reqRating && code && (code.includes(reqRating) || reqRating.includes(code)));
      return matchesModel && r.isCurrent;
    });

    const nonCurrentMatch = candidate.aircraftRatings.find((r) => {
      const m = normalize(r.model);
      return reqModel && (m.includes(reqModel) || reqModel.includes(m));
    });

    const mfgMatch = candidate.aircraftRatings.find(
      (r) => reqMfg && normalize(r.manufacturer).includes(reqMfg)
    );

    if (exactCurrent) {
      aircraftRatio = 1;
      explanation.push(`Current type experience on ${exactCurrent.manufacturer} ${exactCurrent.model}`);
    } else if (nonCurrentMatch) {
      aircraftRatio = 0.55;
      explanation.push(`Prior (non-current) rating on ${nonCurrentMatch.manufacturer} ${nonCurrentMatch.model}`);
      if (isPilotCategory) missingMandatory.push(`Current type rating required: ${requirement.aircraftModel || requirement.requiredTypeRating}`);
    } else if (mfgMatch) {
      aircraftRatio = 0.3;
      explanation.push(`Related manufacturer experience (${mfgMatch.manufacturer})`);
      if (isPilotCategory) missingMandatory.push(`Specific type rating required: ${requirement.aircraftModel || requirement.requiredTypeRating}`);
    } else {
      aircraftRatio = 0;
      if (isPilotCategory) missingMandatory.push(`Missing aircraft type rating: ${requirement.aircraftModel || requirement.requiredTypeRating}`);
      else explanation.push("No listed experience on requested aircraft model");
    }
  }

  // 2. Availability match
  let availRatio = 0;
  if (candidate.hasActiveBookingOverlap) {
    availRatio = 0;
    explanation.push("Schedule conflict detected with confirmed booking");
  } else if (candidate.availabilityStatus === "available") {
    availRatio = 1;
    explanation.push("Marked available for assignment");
  } else if (
    candidate.availabilityStatus === "available_from_date" &&
    candidate.availableFromDate &&
    candidate.availableFromDate <= requirement.startDate
  ) {
    availRatio = 0.9;
    explanation.push(`Available from ${candidate.availableFromDate}`);
  } else if (candidate.availabilityStatus === "available_from_date") {
    availRatio = 0.35;
    explanation.push(`Available after requested start date (${candidate.availableFromDate})`);
  } else {
    availRatio = 0.1;
    explanation.push("Currently marked unavailable");
  }

  // 3. Experience match
  const minTotal = requirement.minTotalHours ?? 0;
  const minPic = requirement.minPicHours ?? 0;
  let expRatio = 1;
  if (isPilotCategory) {
    const totalOk = minTotal <= 0 ? 1 : Math.min(1, candidate.totalFlightHours / minTotal);
    const picOk = minPic <= 0 ? 1 : Math.min(1, candidate.picHours / minPic);
    expRatio = totalOk * 0.5 + picOk * 0.5;
    if (minTotal > 0 && candidate.totalFlightHours < minTotal) {
      missingMandatory.push(`Minimum total hours not met (${candidate.totalFlightHours}/${minTotal})`);
    }
    if (minPic > 0 && candidate.picHours < minPic) {
      missingMandatory.push(`Minimum PIC hours not met (${candidate.picHours}/${minPic})`);
    }
    if (expRatio >= 1) {
      explanation.push(`Meets flight-hour requirements (${candidate.totalFlightHours.toLocaleString()} hrs total / ${candidate.picHours.toLocaleString()} PIC)`);
    }
  } else {
    expRatio = Math.min(1, Math.max(0.4, candidate.totalExperienceYears / 3));
    explanation.push(`${candidate.totalExperienceYears} years aviation experience`);
  }

  // 4. Location suitability
  let locRatio = 0.4;
  const reqLoc = normalize(requirement.assignmentLocation);
  const reqCountry = normalize(requirement.country);
  const reqRegion = normalize(requirement.region);
  const candLoc = normalize(candidate.currentLocation);
  const prefCountries = candidate.preferredCountries.map(normalize);
  const prefRegions = candidate.preferredRegions.map(normalize);

  if (reqLoc && candLoc && (candLoc.includes(reqLoc) || reqLoc.includes(candLoc))) {
    locRatio = 1;
    explanation.push(`Based at or near ${requirement.assignmentLocation}`);
  } else if (reqCountry && prefCountries.some((c) => c.includes(reqCountry) || reqCountry.includes(c))) {
    locRatio = 0.85;
    explanation.push(`Prefers assignments in ${requirement.country}`);
  } else if (reqRegion && prefRegions.some((r) => r.includes(reqRegion) || reqRegion.includes(r))) {
    locRatio = 0.75;
    explanation.push(`Covers region: ${requirement.region}`);
  } else {
    locRatio = 0.35;
    explanation.push("Positioning/relocation may be required");
  }

  // 5. Other requirements (verification & regulatory alignment)
  let otherRatio = 0.5;
  if (candidate.verificationStatus === "approved") otherRatio += 0.3;
  if (!requirement.jurisdiction || candidate.jurisdictionMatch !== false) otherRatio += 0.2;
  otherRatio = Math.min(1, otherRatio);

  const breakdown: MatchBreakdown = {
    aircraftQualification: Math.round(aircraftRatio * weights.aircraftQualification * scale * 10) / 10,
    availability: Math.round(availRatio * weights.availability * scale * 10) / 10,
    experience: Math.round(expRatio * weights.experience * scale * 10) / 10,
    location: Math.round(locRatio * weights.location * scale * 10) / 10,
    otherRequirements: Math.round(otherRatio * weights.otherRequirements * scale * 10) / 10,
  };

  const score = Math.min(
    100,
    Math.round(
      (breakdown.aircraftQualification +
        breakdown.availability +
        breakdown.experience +
        breakdown.location +
        breakdown.otherRequirements) *
        10
    ) / 10
  );

  const mandatoryMet = missingMandatory.length === 0;
  let tier: MatchResult["tier"] = "potential_match";
  if (mandatoryMet && candidate.verificationStatus === "approved" && score >= 75) {
    tier = "verified_match";
  } else if (aircraftRatio >= 0.9 && categoryMatch) {
    tier = "qualification_match";
  }

  return {
    score,
    tier,
    mandatoryMet,
    missingMandatory,
    breakdown,
    explanation,
  };
}
