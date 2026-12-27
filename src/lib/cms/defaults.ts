export interface CmsSectionDefault {
  sectionKey: string;
  pageSlug: string;
  title: string;
  subtitle: string;
  body: Record<string, unknown>;
  imageUrl?: string;
}

export const DEFAULT_CMS_SECTIONS: CmsSectionDefault[] = [
  {
    sectionKey: "hero",
    pageSlug: "home",
    title: "Redefining Aviation Workforce.",
    subtitle:
      "Connecting exceptional aviation professionals with the world's most discerning aviation operators.",
    imageUrl: "/images/hero-jet.jpg",
    body: {
      eyebrow: "PRIVATE AVIATION WORKFORCE SOLUTIONS",
      primaryCta: "Find Aviation Professionals",
      primaryHref: "/register?role=operator",
      secondaryCta: "Join Our Professional Network",
      secondaryHref: "/register?role=professional",
      tagline: "Verified pilots. Verified crew. Global standards.",
    },
  },
  {
    sectionKey: "intro",
    pageSlug: "home",
    title: "Aviation Workforce, On Demand.",
    subtitle:
      "Aestra Jets connects verified pilots, cabin crew and aviation professionals with aviation operators through a flexible, technology-enabled workforce platform.",
    body: {
      features: [
        {
          title: "24/7 Availability",
          description:
            "Digital requirement submission and crew discovery built around the round-the-clock tempo of business aviation.",
          label: "PLATFORM CAPABILITY",
        },
        {
          title: "Verified Professionals",
          description:
            "Structured human review of licences, medicals, type ratings, training records, and identity documents before approval.",
          label: "MULTI-STEP REVIEW",
        },
        {
          title: "Global Network",
          description:
            "Architected across DGCA, EASA, FAA and ICAO frameworks to support regional and international aviation operations as the network grows.",
          label: "EXPANDING COVERAGE",
        },
      ],
    },
  },
  {
    sectionKey: "vision",
    pageSlug: "home",
    title: "Our Vision",
    subtitle:
      "To become the world's most trusted aviation workforce platform, connecting exceptional aviation professionals with operators across the globe while redefining how business aviation manages its workforce.",
    body: {
      attribution: "Every professional, verified. Every flight, assured.",
    },
  },
  {
    sectionKey: "cta_final",
    pageSlug: "home",
    title: "Every Mission Deserves the Right Crew.",
    subtitle:
      "Whether you are sourcing qualified crew for an upcoming sector or seeking flexible assignments tailored to your qualifications, begin with the Aestra Jets standard.",
    body: {
      primaryCta: "Find Professionals",
      secondaryCta: "Join Aestra Jets",
    },
  },
  {
    sectionKey: "about_overview",
    pageSlug: "about",
    title: "The Infrastructure Behind Every Exceptional Flight",
    subtitle:
      "Aestra Jets is a private aviation workforce platform connecting verified pilots, cabin crew, and qualified aviation professionals with private aircraft owners, charter operators, corporate flight departments, and aircraft management companies.",
    imageUrl: "/images/cockpit-crew.jpg",
    body: {
      paragraphs: [
        "Unlike traditional charter brokers or aircraft management companies, Aestra Jets does not operate aircraft or sell flights. We solve one of the industry's most persistent challenges: fast, reliable, compliant access to exceptional crew, precisely when they are needed.",
        "From single flights and seasonal operations to ferry flights, positioning flights, aircraft deliveries, and emergency crew replacements, operators gain the flexibility of a full crew bench without the fixed burden of maintaining one.",
        "Every professional undergoes structured document verification and human reviewer sign-off prior to marketplace visibility. Final operational eligibility remains the responsibility of authorised operator personnel.",
      ],
    },
  },
];

export const DEFAULT_FAQS = [
  {
    category: "general",
    question: "Does Aestra Jets operate aircraft or sell charter flights?",
    answer:
      "No. Aestra Jets is strictly a technology-enabled aviation workforce platform. We do not operate aircraft, hold an Air Operator Certificate, act as an aviation authority, or sell flights. We connect verified aviation professionals with independent aviation operators.",
  },
  {
    category: "verification",
    question: "How does credential verification work?",
    answer:
      "Uploaded documents, including licences, medical certificates, aircraft type ratings, recurrent training records, and identity documents, are never automatically marked verified. Each file is reviewed by authorised internal verification staff, recorded with reviewer audit history and expiry tracking, and flagged for renewal before expiration.",
  },
  {
    category: "verification",
    question: "Does verification on Aestra Jets replace operator regulatory checks?",
    answer:
      "No. While Aestra Jets conducts rigorous document screening and workflow verification, final regulatory compliance, operational suitability, licence currency, and crew duty-time confirmation must always be verified and approved by the operator's authorised personnel.",
  },
  {
    category: "operators",
    question: "Who can register as an operator?",
    answer:
      "Private aircraft owners, charter operators, aircraft management companies, corporate flight departments, air ambulance operators, and government/VIP aviation units may apply. Full marketplace access is granted only after organisation verification.",
  },
  {
    category: "professionals",
    question: "Which aviation professionals can join Aestra Jets?",
    answer:
      "Captains, First Officers, Second Officers, Cabin Crew, Senior Cabin Crew, Flight Instructors, and other qualified business aviation specialists may create a profile and submit documentation for review.",
  },
  {
    category: "payments",
    question: "How are payments and platform fees handled?",
    answer:
      "The platform supports modular commercial models (percentage commission, fixed service fee, or enterprise agreements) and dual-gateway payment architecture (Stripe for international and Razorpay for India). Transactions are confirmed exclusively via verified payment provider webhooks; raw card details are never stored on Aestra Jets servers.",
  },
  {
    category: "operators",
    question: "How quickly can crew be sourced for short-notice or AOG cover?",
    answer:
      "Operators can filter verified professionals by type rating, base, and live availability and send direct invitations within minutes. Actual confirmation timing depends on crew response, positioning distance, and duty-time limits.",
  },
  {
    category: "verification",
    question: "Are my passport, licence number, and contact details visible to the public?",
    answer:
      "No. Sensitive identity files, medical certificates, licence numbers, and direct contact information stay in private encrypted storage and are never shown on public pages. Only authorised reviewers and confirmed workflow steps access required records.",
  },
  {
    category: "professionals",
    question: "Is there any fee to create a pilot or cabin crew profile?",
    answer:
      "Creating a professional profile, uploading qualifications for review, and publishing your availability calendar is free. Any commercial terms apply only to confirmed assignments.",
  },
];

export const INDUSTRY_CHALLENGES = [
  {
    num: "01",
    title: "High Fixed Costs",
    desc: "Maintaining permanent flight crews through variable seasonal demand inflates operating overhead across fleets.",
  },
  {
    num: "02",
    title: "Underutilized Talent",
    desc: "Experienced, type-rated pilots and cabin crew frequently hold unscheduled capacity between primary rosters.",
  },
  {
    num: "03",
    title: "Limited Flexibility",
    desc: "Conventional staffing models struggle to adapt to ad-hoc missions, ferry flights, deliveries, and peak windows.",
  },
  {
    num: "04",
    title: "Slow Crew Sourcing",
    desc: "Fragmented informal referrals, phone chains, and spreadsheets delay mission readiness when timing matters.",
  },
  {
    num: "05",
    title: "Last-Minute Shortages",
    desc: "Illness, AOG recovery, or schedule shifts can leave flight departments scrambling for qualified cover.",
  },
  {
    num: "06",
    title: "Limited Verification",
    desc: "Unstructured CVs and manually emailed PDFs lack audit trails, expiry monitoring, and standardised review.",
  },
];

export const WORKFLOW_STEPS = [
  {
    num: "I",
    title: "Submit Requirement",
    desc: "Operators publish aircraft type, dates, jurisdiction, experience thresholds, and commercial parameters.",
  },
  {
    num: "II",
    title: "Search Verified Crew",
    desc: "Filter approved professionals by type rating, flight hours, location, and real-time availability.",
  },
  {
    num: "III",
    title: "Crew Verification",
    desc: "Review structured match factors, current qualification status, and authorised verification records.",
  },
  {
    num: "IV",
    title: "Booking Confirmation",
    desc: "Agree commercial terms, complete compliance sign-off, and lock schedules with conflict protection.",
  },
  {
    num: "V",
    title: "Secure Payment",
    desc: "Process transactions through webhook-verified gateway infrastructure with automated invoicing.",
  },
  {
    num: "VI",
    title: "Successful Mission",
    desc: "Track assignment completion, settle compensation, and record structured performance feedback.",
  },
];

export const WHO_WE_SERVE = [
  { title: "Private Aircraft Owners", desc: "Dedicated relief and trip-based crew for single or multi-aircraft private ownership." },
  { title: "Charter Operators", desc: "On-demand capacity to meet peak charter demand without permanent roster bloat." },
  { title: "Aircraft Management Companies", desc: "Standardised crew benches across diverse managed tails and registries." },
  { title: "Corporate Flight Departments", desc: "Discreet, audit-ready backup pilots and senior cabin crew for executive missions." },
  { title: "Air Ambulance Operators", desc: "Time-sensitive qualified flight deck support for critical medical missions." },
  { title: "Government & VIP Aviation", desc: "Vetted professionals aligned with high-discretion diplomatic and head-of-state protocols." },
];

export const PLATFORM_SERVICES = [
  { slug: "verified-pilot-network", title: "Verified Pilot Network", desc: "Access Captains, First Officers, and Second Officers with structured flight-hour and type-rating records." },
  { slug: "cabin-crew-solutions", title: "Cabin Crew Solutions", desc: "Corporate flight attendants and senior cabin crew trained in VIP service and safety protocols." },
  { slug: "on-demand-flight-crew", title: "On-Demand Flight Crew", desc: "Trip-based, ferry, positioning, delivery, and seasonal contract assignments without permanent overhead." },
  { slug: "emergency-crew-replacement", title: "Emergency Crew Replacement", desc: "Rapid filtering and invitation tools built for urgent short-notice operational recovery." },
  { slug: "crew-verification", title: "Crew Verification", desc: "Dedicated internal review workflow covering identity, licence, medical, and training documentation." },
  { slug: "crew-scheduling", title: "Crew Scheduling", desc: "Centralised availability calendars with automated conflict checks against confirmed assignments." },
  { slug: "secure-booking", title: "Secure Booking", desc: "End-to-end 15-stage booking lifecycle with commercial terms agreement and full audit trail." },
  { slug: "payment-management", title: "Payment Management", desc: "Gateway-ready invoicing, fee calculation, webhook confirmation, refunds, and payout tracking." },
  { slug: "workforce-solutions", title: "Workforce Solutions", desc: "Configurable matching engines and requirement templates tailored to multi-tail operations." },
  { slug: "enterprise-crew-support", title: "Enterprise Crew Support", desc: "Dedicated account governance, multi-user operator teams, and custom commercial agreements." },
];

export const WHY_AESTRA_POINTS = [
  "Verified Professionals",
  "Faster Crew Sourcing",
  "Flexible Staffing",
  "Cost Optimization",
  "Premium Customer Support",
  "Secure Payment Process",
  "Transparent Pricing",
  "Industry-Focused Expertise",
  "Global Scalability",
  "Technology-Enabled Workforce",
];

export const BENEFITS_COLUMNS = [
  {
    heading: "For Aircraft Owners & Operators",
    tagline: "Your crew bench, without the overhead.",
    items: [
      "Reduce fixed staffing costs",
      "Hire strictly when required",
      "Access verified professionals",
      "Faster crew replacement",
      "Simplified compliance operations",
    ],
  },
  {
    heading: "For Pilots & Cabin Crew",
    tagline: "Fly further, on your own terms.",
    items: [
      "More flying opportunities",
      "Flexible contract assignments",
      "Higher earning potential",
      "Verified professional reputation",
      "Structured, secure payments",
    ],
  },
  {
    heading: "For the Aviation Industry",
    tagline: "Redefining workforce standards.",
    items: [
      "Better workforce utilisation",
      "Improved operational efficiency",
      "Faster crew availability",
      "Greater scheduling flexibility",
      "Higher professional standards",
    ],
  },
];
