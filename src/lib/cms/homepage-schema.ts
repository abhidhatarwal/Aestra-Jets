import {
  INDUSTRY_CHALLENGES,
  WORKFLOW_STEPS,
  WHO_WE_SERVE,
  PLATFORM_SERVICES,
  WHY_AESTRA_POINTS,
  BENEFITS_COLUMNS,
} from "./defaults";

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
}

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    eyebrow: "Private Aviation Workforce Solutions",
    supportingTagline: "Verified pilots. Verified crew. Global standards.",
    headline: "Redefining Aviation Workforce.",
    subtitle:
      "Connecting exceptional aviation professionals with the world's most discerning aviation operators.",
    quote: "We do not sell flights. We supply the people who make them possible.",
    primaryCta: "Find Aviation Professionals",
    secondaryCta: "Join Our Professional Network",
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
    body: "Every uploaded licence, medical certificate, simulator check, and identity document is logged under immutable reviewer audit history with expiry tracking. A high match score never overrides mandatory safety requirements — final operational suitability is always confirmed by authorised operator personnel.",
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
    primaryCta: "Find Professionals",
    secondaryCta: "Join Aestra Jets",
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
};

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
  };
}
