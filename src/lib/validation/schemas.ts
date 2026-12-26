import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(128),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z.string().trim().max(40).optional().default(""),
  role: z.enum(["operator", "professional"], {
    errorMap: () => ({ message: "Please select Operator or Aviation Professional." }),
  }),
  // Optional operator org fields at signup
  companyName: z.string().trim().max(160).optional(),
  organisationType: z
    .enum([
      "private_aircraft_owner",
      "charter_operator",
      "aircraft_management",
      "corporate_flight_dept",
      "air_ambulance",
      "government_vip",
      "other",
    ])
    .optional(),
  country: z.string().trim().max(100).optional(),
  // Optional professional category at signup
  professionalCategory: z
    .enum([
      "captain",
      "first_officer",
      "second_officer",
      "cabin_crew",
      "senior_cabin_crew",
      "flight_instructor",
      "other",
    ])
    .optional(),
  customRole: z.string().trim().max(120).optional(),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code.").optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const professionalProfileSchema = z.object({
  category: z.enum([
    "captain",
    "first_officer",
    "second_officer",
    "cabin_crew",
    "senior_cabin_crew",
    "flight_instructor",
    "other",
  ]),
  headline: z.string().trim().max(160).optional().nullable(),
  bio: z.string().trim().max(2000).optional().nullable(),
  dateOfBirth: z.string().trim().max(20).optional().nullable(),
  nationality: z.string().trim().max(100).optional().nullable(),
  countryOfResidence: z.string().trim().max(100).optional().nullable(),
  currentLocation: z.string().trim().max(160).optional().nullable(),
  preferredContactMethod: z.enum(["email", "phone", "in_app"]).optional(),
  availabilityStatus: z.enum(["available", "unavailable", "available_from_date"]).optional(),
  availableFromDate: z.string().trim().max(20).optional().nullable(),
  shortTermAvailable: z.boolean().optional(),
  longTermAvailable: z.boolean().optional(),
  preferredCountries: z.array(z.string()).optional(),
  preferredRegions: z.array(z.string()).optional(),
  preferredAircraftCategories: z.array(z.string()).optional(),
  expectedDailyRate: z.number().nonnegative().optional().nullable(),
  expectedCurrency: z.enum(["USD", "EUR", "INR", "AED", "GBP"]).optional(),
  totalFlightHours: z.number().nonnegative().optional(),
  picHours: z.number().nonnegative().optional(),
  sicHours: z.number().nonnegative().optional(),
  multiEngineHours: z.number().nonnegative().optional(),
  instrumentHours: z.number().nonnegative().optional(),
  totalExperienceYears: z.number().nonnegative().optional(),
  lastFlightDate: z.string().trim().max(20).optional().nullable(),
  profileVisibility: z.enum(["verified_operators", "all_operators", "hidden"]).optional(),
});

export const operatorOrgSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  registrationNumber: z.string().trim().max(100).optional().nullable(),
  organisationType: z.enum([
    "private_aircraft_owner",
    "charter_operator",
    "aircraft_management",
    "corporate_flight_dept",
    "air_ambulance",
    "government_vip",
    "other",
  ]),
  country: z.string().trim().min(2).max(100),
  officeAddress: z.string().trim().max(300).optional().nullable(),
  website: z.string().trim().max(200).optional().nullable(),
  companyEmail: z.string().trim().email(),
  authorisedRepresentative: z.string().trim().min(2).max(120),
  contactNumber: z.string().trim().max(40).optional().nullable(),
  aocNumber: z.string().trim().max(100).optional().nullable(),
  taxIdentifier: z.string().trim().max(100).optional().nullable(),
});

export const requirementSchema = z.object({
  title: z.string().trim().min(4).max(160),
  professionalCategory: z.enum([
    "captain",
    "first_officer",
    "second_officer",
    "cabin_crew",
    "senior_cabin_crew",
    "flight_instructor",
    "other",
  ]),
  requiredPosition: z.string().trim().min(2).max(120),
  aircraftManufacturer: z.string().trim().max(100).optional().nullable(),
  aircraftModel: z.string().trim().max(100).optional().nullable(),
  requiredTypeRating: z.string().trim().max(100).optional().nullable(),
  assignmentLocation: z.string().trim().min(2).max(160),
  departureLocation: z.string().trim().max(160).optional().nullable(),
  country: z.string().trim().max(100).optional().nullable(),
  region: z.string().trim().max(100).optional().nullable(),
  startDate: z.string().trim().min(8),
  endDate: z.string().trim().min(8),
  reportingDatetime: z.string().trim().optional().nullable(),
  minTotalHours: z.number().nonnegative().optional().default(0),
  minPicHours: z.number().nonnegative().optional().default(0),
  licenceRequirements: z.string().trim().max(500).optional().nullable(),
  otherQualifications: z.string().trim().max(500).optional().nullable(),
  jurisdiction: z.string().trim().max(100).optional().nullable(),
  compensationAmount: z.number().nonnegative().optional().nullable(),
  compensationCurrency: z.enum(["USD", "EUR", "INR", "AED", "GBP"]).default("USD"),
  compensationUnit: z.enum(["per_day", "fixed", "hourly", "monthly"]).default("per_day"),
  accommodationProvided: z.boolean().default(true),
  travelProvided: z.boolean().default(true),
  additionalInstructions: z.string().trim().max(2000).optional().nullable(),
  applicationDeadline: z.string().trim().optional().nullable(),
  isUrgent: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  organisation: z.string().trim().max(160).optional().default(""),
  inquiryType: z.enum(["operator", "professional", "enterprise", "general"]).default("general"),
  message: z.string().trim().min(10, "Please provide a brief message.").max(3000),
});
