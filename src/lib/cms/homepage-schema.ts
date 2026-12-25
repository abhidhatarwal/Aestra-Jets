import {
  INDUSTRY_CHALLENGES,
  WORKFLOW_STEPS,
  WHO_WE_SERVE,
  PLATFORM_SERVICES,
  WHY_AESTRA_POINTS,
  BENEFITS_COLUMNS,
} from "./defaults";

export interface NavLinkConfig {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

export interface SitePagesContent {
  navigation: {
    headerLinks: NavLinkConfig[];
    footerCompanyHeading: string;
    footerCompanyLinks: NavLinkConfig[];
    footerLegalHeading: string;
    footerLegalLinks: NavLinkConfig[];
  };
  homeAircraftStrip: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    items: Array<{ id: "light" | "midsize" | "heavy" | "ultra"; title: string; imageUrl: string }>;
  };
  homeCrewSection: {
    eyebrow: string;
    heading: string;
    body: string;
    ctaLabel: string;
    roles: string[];
    boxHeading: string;
  };
  homeFaqPreview: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
  };
  homeProblemSolution: {
    eyebrow: string;
    heading: string;
    problemHeading: string;
    problemTag: string;
    solutionHeading: string;
    solutionTag: string;
    pairs: Array<{
      problemTitle: string;
      problemDesc: string;
      solutionTitle: string;
      solutionDesc: string;
    }>;
  };
  homeProcess: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    steps: Array<{
      num: string;
      title: string;
      desc: string;
      statusLabel: string;
      details: Array<{ label: string; value: string }>;
    }>;
  };
  about: {
    eyebrow: string;
    heading: string;
    intro: string;
    heroImageUrl: string;
    storyParagraph1: string;
    storyParagraph2: string;
    principlesEyebrow: string;
    principlesHeading: string;
    principles: Array<{ title: string; desc: string }>;
    governanceEyebrow: string;
    governanceHeading: string;
    governanceCtaLabel: string;
    governanceDesc: string;
    governanceTiers: string[];
    ctaPrimary: string;
    ctaSecondary: string;
    ctaTertiary: string;
  };
  servicesMeta: {
    ctaLabel: string;
    pillars: Array<{ eyebrow: string; title: string; slugs: string[] }>;
  };
  operators: {
    eyebrow: string;
    heading: string;
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    modelsEyebrow: string;
    modelsHeading: string;
    models: Array<{
      eyebrow: string;
      title: string;
      summary: string;
      points: string[];
      ctaLabel: string;
      ctaHref: string;
    }>;
    advantagesHeading: string;
  };
  aircraft: {
    eyebrow: string;
    heading: string;
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    showcase: Array<{
      id: "light" | "midsize" | "heavy" | "ultra";
      title: string;
      examples: string;
      crew: string;
      imageUrl: string;
    }>;
    explorerEyebrow: string;
    explorerHeading: string;
    explorerDesc: string;
    explorerDisclaimer: string;
  };
  howItWorks: {
    eyebrow: string;
    primaryCta: string;
    secondaryCta: string;
    platformEyebrow: string;
    platformHeading: string;
    operatorTabLabel: string;
    crewTabLabel: string;
    operatorTrack: {
      eyebrow: string;
      title: string;
      desc: string;
      cards: Array<{ label: string; title: string; detail: string }>;
      checklist: string[];
    };
    crewTrack: {
      eyebrow: string;
      title: string;
      desc: string;
      cards: Array<{ label: string; title: string; detail: string }>;
      checklist: string[];
    };
    safetyEyebrow: string;
    safetyHeading: string;
    safetyIntro: string;
    safetySteps: Array<{ step: string; title: string; desc: string }>;
  };
  careers: {
    eyebrow: string;
    heading: string;
    intro: string;
    functions: Array<{ title: string; desc: string }>;
    boxHeading: string;
    boxDesc: string;
    primaryCta: string;
    secondaryCta: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    intro: string;
    email: string;
    websiteText: string;
    responseTime: string;
    brochureCtaLabel: string;
    brochurePendingNote: string;
    submitLabel: string;
    sentHeading: string;
    sentMessage: string;
  };
  faqPage: {
    eyebrow: string;
    heading: string;
  };
}

export interface HomepageContent {
  hero: {
    eyebrow: string;
    supportingTagline: string;
    headline: string;
    subtitle: string;
    quote: string;
    primaryCta: string;
    secondaryCta: string;
    imageUrl: string;
  };
  intro: {
    eyebrow: string;
    heading: string;
    description: string;
    features: Array<{ label: string; title: string; desc: string }>;
  };
  challenges: {
    eyebrow: string;
    heading: string;
    items: Array<{ num: string; title: string; desc: string }>;
  };
  workflow: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    steps: Array<{ num: string; title: string; desc: string }>;
  };
  trustSplit: {
    eyebrow: string;
    heading: string;
    body: string;
    ctaLabel: string;
    imageUrl: string;
  };
  whoWeServe: {
    eyebrow: string;
    heading: string;
    items: Array<{ title: string; desc: string }>;
  };
  services: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    items: Array<{ slug: string; title: string; desc: string }>;
  };
  whyAestra: {
    eyebrow: string;
    heading: string;
    imageUrl: string;
    points: string[];
  };
  benefits: {
    eyebrow: string;
    heading: string;
    columns: Array<{ heading: string; tagline: string; items: string[] }>;
  };
  joinCta: {
    operatorEyebrow: string;
    operatorHeading: string;
    operatorDesc: string;
    operatorCta: string;
    crewEyebrow: string;
    crewHeading: string;
    crewDesc: string;
    crewCta: string;
  };
  vision: {
    eyebrow: string;
    statement: string;
    attribution: string;
  };
  finalCta: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
  };
  footer: {
    tagline: string;
    description: string;
    email: string;
    websiteText: string;
    bottomTagline: string;
    copyright: string;
  };
  pages: SitePagesContent;
}

export const DEFAULT_SITE_PAGES: SitePagesContent = {
  navigation: {
    headerLinks: [
      { id: "about", label: "About", href: "/about", visible: true },
      { id: "services", label: "Services", href: "/services", visible: true },
      { id: "operators", label: "Operators", href: "/operators", visible: true },
      { id: "aircraft", label: "Aircraft", href: "/aircraft", visible: true },
      { id: "how-it-works", label: "How It Works", href: "/how-it-works", visible: true },
    ],
    footerCompanyHeading: "Company",
    footerCompanyLinks: [
      { id: "careers", label: "Careers", href: "/careers", visible: true },
      { id: "faq", label: "FAQ", href: "/faq", visible: true },
      { id: "contact", label: "Contact", href: "/contact", visible: true },
    ],
    footerLegalHeading: "Legal & Governance",
    footerLegalLinks: [
      { id: "privacy", label: "Privacy Policy", href: "/legal/privacy", visible: true },
      { id: "terms", label: "Terms & Conditions", href: "/legal/terms", visible: true },
      { id: "cookies", label: "Cookie Policy", href: "/legal/cookies", visible: true },
      { id: "operator-agreement", label: "Operator Agreement", href: "/legal/operator-agreement", visible: true },
      { id: "professional-agreement", label: "Professional Agreement", href: "/legal/professional-agreement", visible: true },
      { id: "refund-policy", label: "Payment & Refund Policy", href: "/legal/refund-policy", visible: true },
    ],
  },
  homeAircraftStrip: {
    eyebrow: "Aircraft Coverage",
    heading: "Fleet Classes We Staff For",
    ctaLabel: "Explore Aircraft Hub",
    items: [
      { id: "light", title: "Light Jets", imageUrl: "/images/aircraft-light.jpg" },
      { id: "midsize", title: "Midsize Jets", imageUrl: "/images/aircraft-midsize.jpg" },
      { id: "heavy", title: "Heavy Jets", imageUrl: "/images/aircraft-heavy.jpg" },
      { id: "ultra", title: "Ultra-Long Range", imageUrl: "/images/hero-jet.jpg" },
    ],
  },
  homeCrewSection: {
    eyebrow: "For Pilots & Cabin Crew",
    heading: "Fly Further, On Your Own Terms.",
    body: "Manage your licences, aircraft type ratings, medical certificates, and availability calendar inside a single discreet portal built for business aviation professionals. Sensitive documents and licence numbers are never exposed publicly.",
    ctaLabel: "Create Crew Profile",
    roles: ["Pilots", "Cabin Crew", "Instructors", "Specialists"],
    boxHeading: "Built Around Your Career",
  },
  homeFaqPreview: {
    eyebrow: "Quick Answers",
    heading: "Frequently Asked Questions",
    ctaLabel: "View All FAQs",
  },
  homeProblemSolution: {
    eyebrow: "Why Aestra Jets",
    heading: "The Problem. And Our Solution.",
    problemHeading: "The Problem",
    problemTag: "Legacy Staffing",
    solutionHeading: "Our Solution",
    solutionTag: "Aestra Jets",
    pairs: [
      {
        problemTitle: "High fixed staffing costs",
        problemDesc: "Full-time crew payroll continues during idle seasons.",
        solutionTitle: "Crew strictly on demand",
        solutionDesc: "Engage verified professionals only when a mission requires cover.",
      },
      {
        problemTitle: "Slow, informal sourcing",
        problemDesc: "Phone chains, referrals, and static PDF CVs delay readiness.",
        solutionTitle: "Structured crew discovery",
        solutionDesc: "Filter by type rating, hours, region, and live availability.",
      },
      {
        problemTitle: "Last-minute crew shortages",
        problemDesc: "Illness, AOG recovery, or peak spikes leave tails unstaffed.",
        solutionTitle: "Faster qualified replacement",
        solutionDesc: "Shortlist and invite available crew in minutes.",
      },
      {
        problemTitle: "Unstructured compliance checks",
        problemDesc: "Scattered emails lack expiry alerts and audit history.",
        solutionTitle: "Human-reviewed verification",
        solutionDesc: "Private documents, expiry tracking, and clear audit trails.",
      },
    ],
  },
  homeProcess: {
    eyebrow: "How It Works",
    heading: "Three steps to flight readiness.",
    ctaLabel: "Full process & verification",
    steps: [
      {
        num: "01",
        title: "Post a mission",
        desc: "Share aircraft type, dates, and required ratings in minutes.",
        statusLabel: "Requirement Brief",
        details: [
          { label: "Aircraft class", value: "Light · Midsize · Heavy · Ultra-Long" },
          { label: "Crew position", value: "Captain · First Officer · Cabin Crew" },
          { label: "Mission window", value: "Dates, base & reporting time locked" },
        ],
      },
      {
        num: "02",
        title: "Match verified crew",
        desc: "Discover professionals whose credentials passed human review.",
        statusLabel: "Verification Gates",
        details: [
          { label: "Licence & rating", value: "Reviewed by compliance staff" },
          { label: "Medical & recurrent", value: "Validity checked & expiry-tracked" },
          { label: "Schedule check", value: "Zero overlap with confirmed flights" },
        ],
      },
      {
        num: "03",
        title: "Book & settle",
        desc: "Agree terms, protect schedules, and track invoicing end to end.",
        statusLabel: "Mission Lifecycle",
        details: [
          { label: "Commercial terms", value: "Confirmed inside one booking record" },
          { label: "Calendar lock", value: "Assigned crew blocked automatically" },
          { label: "Invoice & audit", value: "Clean trail from dispatch to payout" },
        ],
      },
    ],
  },
  about: {
    eyebrow: "About Aestra Jets",
    heading: "The Infrastructure Behind Every Exceptional Flight",
    intro:
      "Aestra Jets is a private aviation workforce platform connecting verified pilots, cabin crew, and qualified aviation specialists with private aircraft owners, charter operators, corporate flight departments, and aircraft management companies.",
    heroImageUrl: "/images/jet-cabin.jpg",
    storyParagraph1: "",
    storyParagraph2: "",
    principlesEyebrow: "Core Principles",
    principlesHeading: "The Standard We Operate By",
    principles: [
      { title: "Safety First", desc: "Human-reviewed credentials, never automated rubber stamps." },
      { title: "Absolute Discretion", desc: "Built for private, VIP, and corporate flight departments." },
      { title: "Operational Precision", desc: "Structured matching without informal phone chains." },
      { title: "Global Standards", desc: "Designed around DGCA, EASA, FAA, and ICAO frameworks." },
    ],
    governanceEyebrow: "Governance",
    governanceHeading: "Structured Executive Oversight",
    governanceCtaLabel: "Read Safety & Verification Standard",
    governanceDesc:
      "Accountability spans dedicated executive functions supported by an independent safety compliance line and advisory oversight.",
    governanceTiers: [
      "Executive Leadership",
      "Operations",
      "Independent Compliance",
      "Aviation & Finance",
      "Advisory Board",
    ],
    ctaPrimary: "Get in Touch",
    ctaSecondary: "Get Brochure",
    ctaTertiary: "How It Works",
  },
  servicesMeta: {
    ctaLabel: "Get Started on Aestra Jets",
    pillars: [
      {
        eyebrow: "Pillar I",
        title: "Crew Supply",
        slugs: [
          "verified-pilot-network",
          "cabin-crew-solutions",
          "on-demand-flight-crew",
          "emergency-crew-replacement",
        ],
      },
      {
        eyebrow: "Pillar II",
        title: "Verification & Compliance",
        slugs: ["crew-verification", "crew-scheduling"],
      },
      {
        eyebrow: "Pillar III",
        title: "Operations & Payments",
        slugs: [
          "secure-booking",
          "payment-management",
          "workforce-solutions",
          "enterprise-crew-support",
        ],
      },
    ],
  },
  operators: {
    eyebrow: "For Aviation Operators",
    heading: "Your Crew Bench, Without the Overhead.",
    intro:
      "Source qualified pilots, senior cabin crew, and aviation specialists through a structured, verified marketplace with transparent match scoring, booking conflict protection, and gateway-ready invoicing.",
    primaryCta: "Register Organisation",
    secondaryCta: "Explore Aircraft Hub",
    modelsEyebrow: "Engagement Models",
    modelsHeading: "Two Ways to Deploy Verified Crew",
    models: [
      {
        eyebrow: "Flexible · Trip-by-Trip",
        title: "On-Demand Crew",
        summary:
          "Source verified flight deck and cabin crew strictly when a mission calls for coverage — without expanding permanent headcount.",
        points: [
          "Single sectors, ferry flights & positioning legs",
          "Aircraft deliveries & seasonal demand spikes",
          "Short-notice illness or AOG crew recovery",
          "Pay only per confirmed assignment",
        ],
        ctaLabel: "Submit a Requirement",
        ctaHref: "/register?role=operator",
      },
      {
        eyebrow: "Recurring · Multi-Tail",
        title: "Dedicated Crew Bench",
        summary:
          "Build a standing roster of pre-screened, type-rated professionals tailored to your managed tails, jurisdictions, and SOPs.",
        points: [
          "Saved shortlists across aircraft types & bases",
          "Multi-user flight department & team permissions",
          "Continuous credential expiry tracking",
          "Custom commercial & enterprise agreements",
        ],
        ctaLabel: "Discuss Enterprise Setup",
        ctaHref: "/contact",
      },
    ],
    advantagesHeading: "Operational Advantages",
  },
  aircraft: {
    eyebrow: "Aircraft Hub",
    heading: "Aircraft Categories We Staff For",
    intro:
      "Explore private aviation aircraft classes from agile regional light jets to flagship ultra-long-range cabins — with indicative crew complements and standard verification checklists for both operators and flight crew.",
    primaryCta: "Open Crew Explorer",
    secondaryCta: "Join as Type-Rated Crew",
    showcase: [
      {
        id: "light",
        title: "Light Jets",
        examples: "Phenom 300E · Citation CJ4",
        crew: "2 Pilots · Optional Cabin Crew",
        imageUrl: "/images/aircraft-light.jpg",
      },
      {
        id: "midsize",
        title: "Midsize & Super-Midsize",
        examples: "Challenger 350 · Praetor 600",
        crew: "2 Pilots · 1 Cabin Crew",
        imageUrl: "/images/aircraft-midsize.jpg",
      },
      {
        id: "heavy",
        title: "Heavy Jets",
        examples: "Challenger 650 · Falcon 2000LXS",
        crew: "2–3 Pilots · 1–2 Cabin Crew",
        imageUrl: "/images/aircraft-heavy.jpg",
      },
      {
        id: "ultra",
        title: "Ultra-Long Range",
        examples: "G650ER · Global 7500 · Falcon 8X",
        crew: "3+ Pilots · 2–3 Cabin Crew",
        imageUrl: "/images/hero-jet.jpg",
      },
    ],
    explorerEyebrow: "Interactive Guide",
    explorerHeading: "Aircraft & Crew Complement Explorer",
    explorerDesc:
      "Select an aircraft class and representative airframe to preview typical crew composition, documentation checklists, and ratings required for dispatch.",
    explorerDisclaimer:
      "Indicative guide only. Final flight-time limitations, augmentation, licence validation, and operational approvals remain the responsibility of the operating certificate holder.",
  },
  howItWorks: {
    eyebrow: "How It Works",
    primaryCta: "Submit a Requirement",
    secondaryCta: "Join the Network",
    platformEyebrow: "Inside the Platform",
    platformHeading: "Built for Operators and Flight Crews",
    operatorTabLabel: "For Operators",
    crewTabLabel: "For Pilots & Crew",
    operatorTrack: {
      eyebrow: "Operator Workspace",
      title: "Source, Compare, and Lock Flight Crew",
      desc: "Manage every crew requirement from initial posting through terms agreement, verification sign-off, and payment confirmation inside one disciplined portal.",
      cards: [
        {
          label: "Structured Discovery",
          title: "Filter by Type Rating & Currency",
          detail: "Search approved professionals across category, aircraft model, region, hours, and real-time availability dates.",
        },
        {
          label: "Match Transparency",
          title: "Weighted Fit Without Safety Shortcuts",
          detail: "See why a candidate matches while mandatory document expiries and schedule conflicts remain hard blockers.",
        },
        {
          label: "Lifecycle Control",
          title: "Conflict-Protected Bookings",
          detail: "Agree commercial terms, lock dates without double-booking risk, and retain complete audit records per mission.",
        },
      ],
      checklist: [
        "Private requirement drafts and application tracking",
        "Side-by-side crew comparisons and saved shortlists",
        "Direct encrypted messaging with shortlisted candidates",
        "Structured invoicing and payment status records",
      ],
    },
    crewTrack: {
      eyebrow: "Professional Portal",
      title: "One Discreet Dossier. Complete Control.",
      desc: "Maintain verified aviation credentials, manage document expiry dates, and respond to flexible missions on your schedule — without exposing sensitive personal data publicly.",
      cards: [
        {
          label: "Privacy First",
          title: "Masked Public Listings",
          detail: "Licence numbers, passports, and medical certificates live inside private encrypted storage — never exposed in public search.",
        },
        {
          label: "Expiry Tracking",
          title: "Renewal Reminders Ahead of Time",
          detail: "Track every licence, type rating, recurrent sim check, and medical certificate with status history and replacement uploads.",
        },
        {
          label: "Assignment Flow",
          title: "Applications to Settlements",
          detail: "Update availability dates, apply to matching opportunities, confirm assignments, and download statements.",
        },
      ],
      checklist: [
        "Dedicated Captain, First Officer, Cabin Crew & Specialist profiles",
        "Availability calendar with confirmed-mission conflict protection",
        "Clear document statuses: Submitted, Under Review, Verified",
        "Direct notifications for new invitations and status updates",
      ],
    },
    safetyEyebrow: "Safety & Verification",
    safetyHeading: "Every Credential Reviewed. Every Action Audited.",
    safetyIntro:
      "Human-in-the-loop document verification configured across DGCA, EASA, FAA, and ICAO fields. Aestra Jets is a workforce platform — not a regulator, licence issuer, or aircraft operator.",
    safetySteps: [
      {
        step: "Step 01",
        title: "Private Submission",
        desc: "Licences, medicals, ratings, and records stay in encrypted private storage — never exposed in public listings.",
      },
      {
        step: "Step 02",
        title: "Human Review",
        desc: "Nothing is auto-verified. Compliance staff review every file, record status, and log an immutable audit trail.",
      },
      {
        step: "Step 03",
        title: "Expiry Monitoring",
        desc: "Upcoming expiries surface inside the verification tracker so renewals finish ahead of dispatch.",
      },
      {
        step: "Step 04",
        title: "Operator Sign-Off",
        desc: "Safety gates block expired credentials and conflicts; final operational eligibility always rests with the operator.",
      },
    ],
  },
  careers: {
    eyebrow: "Careers",
    heading: "Shape the Future of Aviation Workforce",
    intro:
      "We welcome enquiries from aviation compliance specialists, verification analysts, enterprise operations leads, and software engineers who share our commitment to precision and safety.",
    functions: [
      {
        title: "Compliance & Verification",
        desc: "Document review analysts and aviation safety specialists supporting DGCA, EASA, FAA, and ICAO verification workflows.",
      },
      {
        title: "Flight Operations",
        desc: "Dispatch-minded operations leads coordinating operator requirements, urgent replacements, and scheduling standards.",
      },
      {
        title: "Enterprise Partnerships",
        desc: "Relationship managers working directly with charter operators, corporate flight departments, and management companies.",
      },
      {
        title: "Platform Engineering",
        desc: "Full-stack and security engineers building reliable marketplace, privacy, and payment infrastructure.",
      },
    ],
    boxHeading: "Looking for Flight or Cabin Assignments?",
    boxDesc:
      "Captains, First Officers, and Cabin Crew should register directly through the Aviation Professional Portal to submit qualifications and availability. Corporate candidates may send an expression of interest via our contact form.",
    primaryCta: "Register as Aviation Professional",
    secondaryCta: "Submit Expression of Interest",
  },
  contact: {
    eyebrow: "Begin the Conversation",
    heading: "Connect With Aestra Jets",
    intro:
      "Whether you are sourcing qualified crew for an upcoming rotation, evaluating enterprise workforce governance, or asking about professional verification, our team will respond via official channels.",
    email: "fly@aestrajets.com",
    websiteText: "www.aestrajets.com",
    responseTime: "Responses within 1 business day",
    brochureCtaLabel: "Get Brochure",
    brochurePendingNote:
      "Our updated company brochure PDF is currently being finalised. Submit the form to receive a copy directly at your email.",
    submitLabel: "Submit Enquiry",
    sentHeading: "Enquiry Received",
    sentMessage: "Your message has been logged in our operations inbox. Our team will follow up shortly.",
  },
  faqPage: {
    eyebrow: "Frequently Asked Questions",
    heading: "Clarity on Every Standard",
  },
};

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    eyebrow: "Private Aviation Workforce",
    supportingTagline: "Verified pilots. Verified crew. Global standards.",
    headline: "On-demand crew for private aviation.",
    subtitle:
      "Hire verified captains, first officers, and cabin crew — or find flexible contract rotations.",
    quote: "",
    primaryCta: "Hire Crew",
    secondaryCta: "Join as Crew",
    imageUrl: "/images/hero-jet.jpg",
  },
  intro: {
    eyebrow: "The Platform",
    heading: "Aviation Workforce, On Demand.",
    description:
      "Aestra Jets connects verified pilots, cabin crew and aviation professionals with aviation operators through a flexible, technology-enabled workforce platform.",
    features: [
      {
        label: "OPERATIONAL TEMPO",
        title: "24/7 Availability",
        desc: "Digital requirement publishing, structured search, and scheduling workflows built around round-the-clock business aviation demands.",
      },
      {
        label: "HUMAN REVIEW STANDARD",
        title: "Verified Professionals",
        desc: "Uploaded licences, medicals, type ratings, training records, and identity documents undergo authorised human review before approval.",
      },
      {
        label: "EXPANDING INFRASTRUCTURE",
        title: "Global Network",
        desc: "Architected across DGCA, EASA, FAA, and ICAO compliance fields to support regional and international aviation staffing as the network grows.",
      },
    ],
  },
  challenges: {
    eyebrow: "Industry Context",
    heading: "What's Holding Business Aviation Back?",
    items: INDUSTRY_CHALLENGES,
  },
  workflow: {
    eyebrow: "Our Solution",
    heading: "A Streamlined Path to Every Mission.",
    ctaLabel: "Explore Full Lifecycle",
    steps: WORKFLOW_STEPS,
  },
  trustSplit: {
    eyebrow: "Built on Trust",
    heading: "Rigorous Screening. Zero Shortcuts. Complete Audit Trails.",
    body: "Every credential undergoes human review with full audit trails and expiry tracking before marketplace approval.",
    ctaLabel: "Read Safety & Verification Standard",
    imageUrl: "/images/cockpit-crew.jpg",
  },
  whoWeServe: {
    eyebrow: "Who We Serve",
    heading: "Tailored for Business Aviation Operations.",
    items: WHO_WE_SERVE,
  },
  services: {
    eyebrow: "Our Services",
    heading: "A Complete Workforce Ecosystem.",
    ctaLabel: "View All Services",
    items: PLATFORM_SERVICES,
  },
  whyAestra: {
    eyebrow: "Why Aestra Jets",
    heading: "Precision Engineered for Discerning Flight Departments.",
    imageUrl: "/images/jet-cabin.jpg",
    points: WHY_AESTRA_POINTS,
  },
  benefits: {
    eyebrow: "Two Sides of One Standard",
    heading: "Built for Operators. Trusted by Professionals.",
    columns: BENEFITS_COLUMNS,
  },
  joinCta: {
    operatorEyebrow: "For Aviation Operators",
    operatorHeading: "Find the Right Crew for Your Next Mission.",
    operatorDesc:
      "Register your flight department or charter organisation, complete verification, and unlock structured crew search, transparent match scoring, and end-to-end booking management.",
    operatorCta: "Register as Operator",
    crewEyebrow: "For Pilots & Cabin Crew",
    crewHeading: "Your Next Aviation Opportunity Starts Here.",
    crewDesc:
      "Build your verified professional dossier, manage document expiry dates, publish your availability calendar, and connect directly with verified operators.",
    crewCta: "Join as Professional",
  },
  vision: {
    eyebrow: "Our Vision",
    statement:
      "To become the world's most trusted aviation workforce platform — connecting exceptional aviation professionals with operators across the globe, while redefining how business aviation manages its workforce.",
    attribution: "Every professional, verified. Every flight, assured.",
  },
  finalCta: {
    eyebrow: "Begin the Conversation",
    heading: "Every Mission Deserves the Right Crew.",
    subtitle:
      "Connect with the Aestra Jets platform to source qualified flight crew or position yourself for flexible global assignments.",
    primaryCta: "Get in Touch",
    secondaryCta: "Get Brochure",
  },
  footer: {
    tagline: "Redefining Aviation Workforce.",
    description:
      "Aestra Jets is a private aviation workforce infrastructure platform connecting verified pilots, cabin crew, and aviation professionals with discerning operators. We do not operate aircraft or sell flights.",
    email: "fly@aestrajets.com",
    websiteText: "www.aestrajets.com",
    bottomTagline: "Verified Pilots · Verified Crew · Global Standards",
    copyright: "© 2026 Aestra Jets. All rights reserved.",
  },
  pages: DEFAULT_SITE_PAGES,
};

function mergePages(raw?: Partial<SitePagesContent>): SitePagesContent {
  const s = raw || {};
  return {
    navigation: {
      headerLinks:
        Array.isArray(s.navigation?.headerLinks) && s.navigation.headerLinks.length > 0
          ? s.navigation.headerLinks
          : DEFAULT_SITE_PAGES.navigation.headerLinks,
      footerCompanyHeading:
        s.navigation?.footerCompanyHeading || DEFAULT_SITE_PAGES.navigation.footerCompanyHeading,
      footerCompanyLinks:
        Array.isArray(s.navigation?.footerCompanyLinks) && s.navigation.footerCompanyLinks.length > 0
          ? s.navigation.footerCompanyLinks
          : DEFAULT_SITE_PAGES.navigation.footerCompanyLinks,
      footerLegalHeading:
        s.navigation?.footerLegalHeading || DEFAULT_SITE_PAGES.navigation.footerLegalHeading,
      footerLegalLinks:
        Array.isArray(s.navigation?.footerLegalLinks) && s.navigation.footerLegalLinks.length > 0
          ? s.navigation.footerLegalLinks
          : DEFAULT_SITE_PAGES.navigation.footerLegalLinks,
    },
    homeAircraftStrip: {
      ...DEFAULT_SITE_PAGES.homeAircraftStrip,
      ...(s.homeAircraftStrip || {}),
      items:
        Array.isArray(s.homeAircraftStrip?.items) && s.homeAircraftStrip.items.length > 0
          ? s.homeAircraftStrip.items
          : DEFAULT_SITE_PAGES.homeAircraftStrip.items,
    },
    homeCrewSection: {
      ...DEFAULT_SITE_PAGES.homeCrewSection,
      ...(s.homeCrewSection || {}),
      roles:
        Array.isArray(s.homeCrewSection?.roles) && s.homeCrewSection.roles.length > 0
          ? s.homeCrewSection.roles
          : DEFAULT_SITE_PAGES.homeCrewSection.roles,
    },
    homeFaqPreview: {
      ...DEFAULT_SITE_PAGES.homeFaqPreview,
      ...(s.homeFaqPreview || {}),
    },
    homeProblemSolution: {
      ...DEFAULT_SITE_PAGES.homeProblemSolution,
      ...(s.homeProblemSolution || {}),
      pairs:
        Array.isArray(s.homeProblemSolution?.pairs) && s.homeProblemSolution.pairs.length > 0
          ? s.homeProblemSolution.pairs
          : DEFAULT_SITE_PAGES.homeProblemSolution.pairs,
    },
    homeProcess: {
      ...DEFAULT_SITE_PAGES.homeProcess,
      ...(s.homeProcess || {}),
      steps:
        Array.isArray(s.homeProcess?.steps) && s.homeProcess.steps.length > 0
          ? s.homeProcess.steps
          : DEFAULT_SITE_PAGES.homeProcess.steps,
    },
    about: {
      ...DEFAULT_SITE_PAGES.about,
      ...(s.about || {}),
      principles:
        Array.isArray(s.about?.principles) && s.about.principles.length > 0
          ? s.about.principles
          : DEFAULT_SITE_PAGES.about.principles,
      governanceTiers:
        Array.isArray(s.about?.governanceTiers) && s.about.governanceTiers.length > 0
          ? s.about.governanceTiers
          : DEFAULT_SITE_PAGES.about.governanceTiers,
    },
    servicesMeta: {
      ...DEFAULT_SITE_PAGES.servicesMeta,
      ...(s.servicesMeta || {}),
      pillars:
        Array.isArray(s.servicesMeta?.pillars) && s.servicesMeta.pillars.length > 0
          ? s.servicesMeta.pillars
          : DEFAULT_SITE_PAGES.servicesMeta.pillars,
    },
    operators: {
      ...DEFAULT_SITE_PAGES.operators,
      ...(s.operators || {}),
      models:
        Array.isArray(s.operators?.models) && s.operators.models.length > 0
          ? s.operators.models
          : DEFAULT_SITE_PAGES.operators.models,
    },
    aircraft: {
      ...DEFAULT_SITE_PAGES.aircraft,
      ...(s.aircraft || {}),
      showcase:
        Array.isArray(s.aircraft?.showcase) && s.aircraft.showcase.length > 0
          ? s.aircraft.showcase
          : DEFAULT_SITE_PAGES.aircraft.showcase,
    },
    howItWorks: {
      ...DEFAULT_SITE_PAGES.howItWorks,
      ...(s.howItWorks || {}),
      operatorTrack: {
        ...DEFAULT_SITE_PAGES.howItWorks.operatorTrack,
        ...(s.howItWorks?.operatorTrack || {}),
        cards:
          Array.isArray(s.howItWorks?.operatorTrack?.cards) && s.howItWorks.operatorTrack.cards.length > 0
            ? s.howItWorks.operatorTrack.cards
            : DEFAULT_SITE_PAGES.howItWorks.operatorTrack.cards,
        checklist:
          Array.isArray(s.howItWorks?.operatorTrack?.checklist) && s.howItWorks.operatorTrack.checklist.length > 0
            ? s.howItWorks.operatorTrack.checklist
            : DEFAULT_SITE_PAGES.howItWorks.operatorTrack.checklist,
      },
      crewTrack: {
        ...DEFAULT_SITE_PAGES.howItWorks.crewTrack,
        ...(s.howItWorks?.crewTrack || {}),
        cards:
          Array.isArray(s.howItWorks?.crewTrack?.cards) && s.howItWorks.crewTrack.cards.length > 0
            ? s.howItWorks.crewTrack.cards
            : DEFAULT_SITE_PAGES.howItWorks.crewTrack.cards,
        checklist:
          Array.isArray(s.howItWorks?.crewTrack?.checklist) && s.howItWorks.crewTrack.checklist.length > 0
            ? s.howItWorks.crewTrack.checklist
            : DEFAULT_SITE_PAGES.howItWorks.crewTrack.checklist,
      },
      safetySteps:
        Array.isArray(s.howItWorks?.safetySteps) && s.howItWorks.safetySteps.length > 0
          ? s.howItWorks.safetySteps
          : DEFAULT_SITE_PAGES.howItWorks.safetySteps,
    },
    careers: {
      ...DEFAULT_SITE_PAGES.careers,
      ...(s.careers || {}),
      functions:
        Array.isArray(s.careers?.functions) && s.careers.functions.length > 0
          ? s.careers.functions
          : DEFAULT_SITE_PAGES.careers.functions,
    },
    contact: {
      ...DEFAULT_SITE_PAGES.contact,
      ...(s.contact || {}),
    },
    faqPage: {
      ...DEFAULT_SITE_PAGES.faqPage,
      ...(s.faqPage || {}),
    },
  };
}

export function mergeHomepageContent(raw: unknown): HomepageContent {
  const src = (raw && typeof raw === "object" ? raw : {}) as Partial<HomepageContent>;
  return {
    hero: { ...DEFAULT_HOMEPAGE_CONTENT.hero, ...(src.hero || {}) },
    intro: {
      ...DEFAULT_HOMEPAGE_CONTENT.intro,
      ...(src.intro || {}),
      features: Array.isArray(src.intro?.features) && src.intro.features.length > 0 ? src.intro.features : DEFAULT_HOMEPAGE_CONTENT.intro.features,
    },
    challenges: {
      ...DEFAULT_HOMEPAGE_CONTENT.challenges,
      ...(src.challenges || {}),
      items: Array.isArray(src.challenges?.items) && src.challenges.items.length > 0 ? src.challenges.items : DEFAULT_HOMEPAGE_CONTENT.challenges.items,
    },
    workflow: {
      ...DEFAULT_HOMEPAGE_CONTENT.workflow,
      ...(src.workflow || {}),
      steps: Array.isArray(src.workflow?.steps) && src.workflow.steps.length > 0 ? src.workflow.steps : DEFAULT_HOMEPAGE_CONTENT.workflow.steps,
    },
    trustSplit: { ...DEFAULT_HOMEPAGE_CONTENT.trustSplit, ...(src.trustSplit || {}) },
    whoWeServe: {
      ...DEFAULT_HOMEPAGE_CONTENT.whoWeServe,
      ...(src.whoWeServe || {}),
      items: Array.isArray(src.whoWeServe?.items) && src.whoWeServe.items.length > 0 ? src.whoWeServe.items : DEFAULT_HOMEPAGE_CONTENT.whoWeServe.items,
    },
    services: {
      ...DEFAULT_HOMEPAGE_CONTENT.services,
      ...(src.services || {}),
      items: Array.isArray(src.services?.items) && src.services.items.length > 0 ? src.services.items : DEFAULT_HOMEPAGE_CONTENT.services.items,
    },
    whyAestra: {
      ...DEFAULT_HOMEPAGE_CONTENT.whyAestra,
      ...(src.whyAestra || {}),
      points: Array.isArray(src.whyAestra?.points) && src.whyAestra.points.length > 0 ? src.whyAestra.points : DEFAULT_HOMEPAGE_CONTENT.whyAestra.points,
    },
    benefits: {
      ...DEFAULT_HOMEPAGE_CONTENT.benefits,
      ...(src.benefits || {}),
      columns: Array.isArray(src.benefits?.columns) && src.benefits.columns.length > 0 ? src.benefits.columns : DEFAULT_HOMEPAGE_CONTENT.benefits.columns,
    },
    joinCta: { ...DEFAULT_HOMEPAGE_CONTENT.joinCta, ...(src.joinCta || {}) },
    vision: { ...DEFAULT_HOMEPAGE_CONTENT.vision, ...(src.vision || {}) },
    finalCta: { ...DEFAULT_HOMEPAGE_CONTENT.finalCta, ...(src.finalCta || {}) },
    footer: { ...DEFAULT_HOMEPAGE_CONTENT.footer, ...(src.footer || {}) },
    pages: mergePages(src.pages),
  };
}
