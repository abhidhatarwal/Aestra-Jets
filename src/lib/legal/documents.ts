export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  slug: string;
  shortTitle: string;
  title: string;
  eyebrow: string;
  effectiveDate: string;
  summary: string;
  sections: LegalSection[];
}

export const LEGAL_DOCUMENTS: Record<string, LegalDocument> = {
  privacy: {
    slug: "privacy",
    shortTitle: "Privacy Policy",
    title: "Privacy Policy",
    eyebrow: "Data Protection & Privacy",
    effectiveDate: "December 2026",
    summary:
      "This Privacy Policy explains how Aestra Jets collects, uses, stores, protects, and deletes personal and organisational data across our website, portals, and services, aligned with India's Digital Personal Data Protection (DPDP) Act, 2023 and applicable international privacy principles including the GDPR.",
    sections: [
      {
        heading: "1. Categories of Personal Data We Collect",
        paragraphs: [
          "We collect only the personal, professional, and organisational information necessary to operate the Aestra Jets workforce marketplace and safeguard platform integrity.",
        ],
        bullets: [
          "Identity & Contact Data: Full name, email address, phone number, country of residence, current location, timezone, date of birth (optional on executive profiles), and preferred contact method.",
          "Aviation Professional Credentials: Licence type and issuing authority (DGCA, EASA, FAA, ICAO, or other), aircraft type ratings, flight hours (total, PIC, SIC, multi-engine, instrument), medical certificate validity dates, recurrent training and simulator check dates, employment history, references, and CV.",
          "Sensitive Verification Documents: Uploaded copies of passports/government identity documents, aviation licences, medical certificates, training records, and endorsements.",
          "Operator Organisation Data: Company name, registration details, Air Operator Certificate (AOC) details where applicable, office address, website, authorised representative information, and corporate verification documents.",
          "Technical & Security Data: Strictly necessary authentication session cookies, IP address, browser metadata, and immutable audit log entries for security and compliance.",
          "Transaction Records: Booking commercial terms, invoices, payment statuses, tax identifiers, and payment provider transaction references. Aestra Jets never stores raw credit/debit card numbers or CVVs.",
        ],
      },
      {
        heading: "2. Purpose & Lawful Basis for Processing",
        paragraphs: [
          "Personal data is processed strictly on the basis of free, specific, informed consent, contractual necessity, legitimate security interest, or legal compliance obligations for the following purposes:",
        ],
        bullets: [
          "Creating and authenticating user accounts across the Professional, Operator, Advisory, and Executive portals.",
          "Reviewing submitted credentials and verification documents through authorised human personnel.",
          "Enabling compliant discovery, matching, shortlisting, and assignment booking between verified aviation professionals and operators.",
          "Processing platform invoices, webhook-confirmed payments, refunds, and payouts via authorised payment partners.",
          "Sending transactional emails, verification notices, document expiry reminders, and security alerts.",
          "Preventing fraud, unauthorised access, credential misrepresentation, and misuse of the platform.",
        ],
      },
      {
        heading: "3. Masking & Private Storage of Sensitive Documents",
        paragraphs: [
          "Aestra Jets applies strict privacy-by-design safeguards to sensitive aviation and identity records.",
          "Passports, government identity documents, licence numbers, and medical certificates are stored in private, access-controlled object storage buckets and served only through short-lived signed URLs to authorised verification personnel. They are never displayed in public search results or exposed to unauthorised organisations.",
        ],
      },
      {
        heading: "4. Consent & Right to Withdraw Consent",
        paragraphs: [
          "Where processing relies on your consent (including optional marketing notifications or profile visibility settings), you may withdraw consent at any time with the same ease with which it was granted by updating your portal settings or emailing fly@aestrajets.com.",
          "Withdrawing consent does not affect the lawfulness of processing performed prior to withdrawal. Where data is strictly required to administer an active booking, payment record, or statutory audit obligation, limited retention may remain legally necessary.",
        ],
      },
      {
        heading: "5. Sharing & Sub-Processors",
        paragraphs: [
          "We do not sell, rent, or trade your personal data. We share limited necessary information only with:",
        ],
        bullets: [
          "Verified counterparties (e.g., an approved operator reviewing a shortlisted crew profile, excluding hidden identity/medical files unless explicitly authorised for assignment compliance).",
          "Trusted infrastructure and service providers strictly under confidentiality obligations, including cloud hosting (Vercel), managed database and encrypted storage (Supabase), transactional email delivery (Resend), and authorised payment gateways (Stripe / Razorpay where enabled).",
          "Aviation authorities, courts, or law enforcement agencies where disclosure is mandated by applicable law.",
        ],
      },
      {
        heading: "6. Data Retention & Erasure",
        paragraphs: [
          "Personal data is retained only for as long as necessary to fulfil the specified purpose or comply with applicable statutory obligations.",
        ],
        bullets: [
          "Active account and credential data remain available while your account is active so you can participate in assignments and document tracking.",
          "Upon verified account deletion request or withdrawal of consent (where no active booking or legal hold exists), personal profile data and stored documents are permanently deleted or anonymised within a reasonable operational window.",
          "Financial invoices, tax records, and security audit logs are retained for minimum statutory periods mandated under applicable tax, corporate, and cybersecurity regulations.",
        ],
      },
      {
        heading: "7. Your Rights",
        paragraphs: [
          "Subject to applicable data protection law (including the DPDP Act, 2023 and GDPR where applicable), you have the right to:",
        ],
        bullets: [
          "Access a summary of the personal data we hold about you and the processing activities performed.",
          "Request correction, completion, or updating of inaccurate or outdated profile records.",
          "Request erasure of personal data no longer required for its stated purpose or legal obligations.",
          "Nominate another individual to exercise your rights in the event of death or incapacity (as provided under the DPDP Act, 2023).",
          "Raise a grievance or privacy complaint using our dedicated redressal channel below.",
        ],
      },
      {
        heading: "8. Grievance Redressal & Regulatory Escalation",
        paragraphs: [
          "If you have any questions, data requests, or complaints regarding how Aestra Jets handles your personal data, please contact our Grievance & Data Protection Desk at fly@aestrajets.com with the subject line 'Privacy / Data Request'.",
          "We acknowledge and respond to grievances within statutory timelines (up to 30 days). If your grievance remains unresolved after exhausting our internal redressal process, you may escalate your complaint to the Data Protection Board of India (DPBI) or your local supervisory authority where applicable.",
        ],
      },
      {
        heading: "9. Cross-Border Processing & Security",
        paragraphs: [
          "Because business aviation operates globally, your data may be processed in secure cloud regions serving India, Europe, and North America subject to encryption in transit (TLS), encrypted storage at rest, role-based access controls, HTTP-only signed session cookies, and audit logging. We notify affected users and authorities of qualifying security incidents in accordance with applicable law.",
        ],
      },
      {
        heading: "10. Updates to This Policy",
        paragraphs: [
          "We may update this Privacy Policy periodically to reflect operational, technical, or regulatory changes. The effective date at the top of this page indicates the latest revision. Continued use of the platform after updates take effect constitutes acknowledgement of the revised policy.",
        ],
      },
    ],
  },

  terms: {
    slug: "terms",
    shortTitle: "Terms & Conditions",
    title: "Terms & Conditions",
    eyebrow: "Platform Governance",
    effectiveDate: "December 2026",
    summary:
      "These Terms & Conditions govern access to and use of the Aestra Jets website, marketplace, APIs, and user portals (www.aestrajets.com). By registering an account or using the platform, you agree to be bound by these Terms.",
    sections: [
      {
        heading: "1. Intermediary Status & Platform Role",
        paragraphs: [
          "Aestra Jets operates an on-demand digital aviation workforce marketplace connecting independent aviation professionals (pilots, cabin crew, and specialists) with private aircraft owners, charter operators, corporate flight departments, and management companies.",
          "Aestra Jets is strictly a technology intermediary. Aestra Jets does not operate aircraft, hold an Air Operator Certificate (AOC), sell flights, issue aviation licences or medical certificates, or act as a civil aviation regulator or direct employer of crew members.",
        ],
      },
      {
        heading: "2. Direct Engagement & Regulatory Responsibility",
        paragraphs: [
          "When an Operator selects and confirms an Aviation Professional for an assignment through the platform, the underlying operational engagement is formed directly between the Operator and the Aviation Professional.",
          "Final verification of licence authenticity, aircraft type-rating currency, medical fitness, recent experience, Flight Duty Time Limitations (FTL), rest requirements, visas, security clearances, insurance coverage, and operational eligibility remains the sole legal responsibility of authorised Operator personnel and the engaged crew member under applicable DGCA, EASA, FAA, ICAO, or local regulations.",
        ],
      },
      {
        heading: "3. Account Eligibility & Security",
        paragraphs: [
          "Users must be at least 18 years of age, possess legal capacity to enter binding agreements, and register under the accurate account category (Operator or Aviation Professional). Administrative and executive seats are provisioned strictly by Aestra Jets leadership.",
          "You are responsible for safeguarding your login credentials, completing mandatory security onboarding where required, and promptly notifying fly@aestrajets.com if you suspect unauthorised access to your account.",
        ],
      },
      {
        heading: "4. Verification Process & No Guarantee of Operational Eligibility",
        paragraphs: [
          "Uploaded documents are never automatically verified. Aestra Jets personnel review submitted files solely for marketplace onboarding and completeness indicators.",
          "Platform matching scores and verification badges are decision-support indicators only and do not constitute regulatory endorsement, legal advice, or confirmation of operational airworthiness or flight readiness.",
        ],
      },
      {
        heading: "5. Acceptable Use & Anti-Circumvention",
        paragraphs: [
          "Users agree to act professionally and lawfully at all times. You may not:",
        ],
        bullets: [
          "Submit falsified, altered, expired, or misleading licences, logbooks, medical certificates, references, or organisational credentials.",
          "Attempt to bypass platform booking workflows or commercial service fees for introductions originated on Aestra Jets.",
          "Access, scrape, copy, or probe another user's private records, documents, or internal APIs without authorisation.",
          "Transmit unlawful, abusive, defamatory, or confidential third-party data (including raw identity documents inside open chat threads).",
          "Interfere with platform stability, security controls, rate limits, or authentication mechanisms.",
        ],
      },
      {
        heading: "6. Commercial Terms & Payments",
        paragraphs: [
          "Where commercial fees, commissions, or subscriptions apply, pricing, applicable taxes, and payment terms are presented clearly prior to confirmation. Payments are confirmed exclusively via verified payment gateway webhooks. Detailed refund and cancellation terms are set out in our Payment & Refund Policy.",
        ],
      },
      {
        heading: "7. Intellectual Property",
        paragraphs: [
          "The Aestra Jets name, metallic logo mark, visual design system, software, workflows, and original copy are the exclusive property of Aestra Jets and may not be copied, modified, trademarked, or redistributed without written permission.",
        ],
      },
      {
        heading: "8. Account Suspension & Termination",
        paragraphs: [
          "Aestra Jets reserves the right to restrict, suspend, or terminate any account immediately if these Terms are breached, credentials are found inaccurate or expired without update, fraud or safety concerns arise, or required by law. Users may request voluntary deactivation subject to completion of open assignments and financial settlements.",
        ],
      },
      {
        heading: "9. Disclaimers & Limitation of Liability",
        paragraphs: [
          "The platform is provided on an 'as-is' and 'as-available' basis without warranties of uninterrupted availability, specific assignment volume, or absolute accuracy of user-supplied content.",
          "To the maximum extent permitted by applicable law, Aestra Jets shall not be liable for indirect, incidental, special, consequential, or punitive damages, flight delays, operational incidents, regulatory fines, or disputes arising between Operators and Aviation Professionals. Aestra Jets' aggregate liability arising from any claim shall not exceed the total platform service fees paid by the claiming user to Aestra Jets in the twelve (12) months immediately preceding the event giving rise to the claim.",
        ],
      },
      {
        heading: "10. Indemnification",
        paragraphs: [
          "You agree to indemnify, defend, and hold harmless Aestra Jets, its leadership, advisors, and affiliates from claims, regulatory penalties, losses, and legal expenses arising out of your breach of these Terms, falsified credentials, operational aviation activities, employment or tax obligations, or violation of third-party rights.",
        ],
      },
      {
        heading: "11. Governing Law & Contact",
        paragraphs: [
          "These Terms are governed by the laws of India, without regard to conflict-of-law principles, and any disputes that cannot be resolved amicably shall be subject to the competent courts in India. For formal notices or enquiries, contact fly@aestrajets.com.",
        ],
      },
    ],
  },

  cookies: {
    slug: "cookies",
    shortTitle: "Cookie Policy",
    title: "Cookie Policy",
    eyebrow: "Browser & Session Controls",
    effectiveDate: "December 2026",
    summary:
      "This Cookie Policy explains how Aestra Jets uses cookies and similar browser storage technologies to keep your account secure, maintain active sessions, and ensure reliable platform performance.",
    sections: [
      {
        heading: "1. What Are Cookies?",
        paragraphs: [
          "Cookies are small text files stored on your device by your browser when you visit a website. They help websites remember secure login sessions, enforce security protections, and deliver consistent functionality across pages.",
        ],
      },
      {
        heading: "2. Strictly Necessary Cookies (Always Active)",
        paragraphs: [
          "Aestra Jets uses strictly necessary, first-party HTTP-only cookies to operate core security and authentication features:",
        ],
        bullets: [
          "aestra_session — Encrypted, HTTP-only, SameSite=Lax signed session token (HTTPS Secure in production) used solely to verify your signed-in identity and enforce role-based access control across portals.",
          "Routing & Security Headers — Technical request headers protecting portal endpoints against unauthorised cross-site access.",
        ],
      },
      {
        heading: "3. Advertising & Third-Party Tracking",
        paragraphs: [
          "Aestra Jets does not sell browsing data and does not run invasive third-party advertising trackers or cross-site profiling cookies.",
        ],
      },
      {
        heading: "4. Local Storage & Preferences",
        paragraphs: [
          "We may use lightweight browser storage strictly for non-sensitive UI preferences (such as keeping your dashboard responsive and reducing redundant network calls) without storing passwords, payment numbers, or sensitive verification documents.",
        ],
      },
      {
        heading: "5. Managing Cookies in Your Browser",
        paragraphs: [
          "You can view, block, or delete cookies anytime through your browser settings (Safari, Chrome, Edge, Firefox, or Brave). Please note that blocking strictly necessary authentication cookies (such as aestra_session) will prevent you from signing into protected Operator, Crew, or Executive portals.",
        ],
      },
      {
        heading: "6. Contact",
        paragraphs: [
          "For questions regarding our use of cookies or session technologies, contact fly@aestrajets.com.",
        ],
      },
    ],
  },

  "operator-agreement": {
    slug: "operator-agreement",
    shortTitle: "Operator Agreement",
    title: "Operator Agreement",
    eyebrow: "Commercial Partnership Terms",
    effectiveDate: "December 2026",
    summary:
      "This Operator Agreement sets out the obligations and operational standards for private aircraft owners, charter operators, corporate flight departments, aircraft management companies, air ambulance operators, and government/VIP aviation organisations using Aestra Jets.",
    sections: [
      {
        heading: "1. Organisational Verification & Authority",
        paragraphs: [
          "Before gaining full marketplace access, every Operator must provide accurate corporate details, authorised representative information, and supporting operating credentials (such as AOC or registration documentation where applicable).",
          "By registering, the authorised representative confirms they hold full corporate authority to bind the Organisation and engage aviation personnel on its behalf.",
        ],
      },
      {
        heading: "2. Crew Requirements & Accurate Briefings",
        paragraphs: [
          "Operators agree to publish accurate, complete, and lawful crew requirements including aircraft manufacturer/model, required type rating, reporting dates and locations, estimated duration, minimum flight experience, jurisdiction requirements, accommodation/travel arrangements, and transparent commercial compensation.",
        ],
      },
      {
        heading: "3. Independent Pre-Flight Compliance & Operational Control",
        paragraphs: [
          "Aestra Jets supplies access to verified candidate profiles and workflow tooling only. Operational control of the aircraft and final regulatory sign-off remain strictly with the Operator.",
          "Prior to every dispatch, the Operator must independently confirm licence validity, endorsements, Class 1/2 medical status, recency, English proficiency, FTL/rest compliance, visas, security vetting, dangerous goods training, and aviation insurance coverage covering contracted crew.",
        ],
      },
      {
        heading: "4. Booking Integrity & Schedule Conflicts",
        paragraphs: [
          "Once commercial terms are accepted and a booking is confirmed, the Operator agrees to honour the agreed rate, duties, travel, accommodation, and cancellation terms. Confirmed crew assignments must not be double-booked without written agreement and safety clearance.",
        ],
      },
      {
        heading: "5. Confidentiality & Data Protection",
        paragraphs: [
          "Crew profiles, contact information, and authorised documents accessed through Aestra Jets may be used strictly for evaluating and administering legitimate flight assignments. Operators must protect candidate personal data against unauthorised disclosure, retention, or sharing with unrelated third parties.",
        ],
      },
      {
        heading: "6. Payment Obligations & Anti-Circumvention",
        paragraphs: [
          "Operators agree to settle confirmed invoices, crew compensation, applicable taxes, and platform service fees on time via authorised payment channels. Operators may not bypass Aestra Jets to directly contract crew introduced through the platform solely to avoid agreed platform fees.",
        ],
      },
      {
        heading: "7. Insurance & Indemnification",
        paragraphs: [
          "Operators must maintain appropriate hull, third-party liability, and crew-covering aviation insurance required by applicable law and operational category, and indemnify Aestra Jets against flight operations claims, employment claims, or regulatory violations arising under the Operator's operational control.",
        ],
      },
      {
        heading: "8. Contact & Governance",
        paragraphs: [
          "Questions regarding corporate onboarding, enterprise agreements, or compliance notices may be addressed to fly@aestrajets.com.",
        ],
      },
    ],
  },

  "professional-agreement": {
    slug: "professional-agreement",
    shortTitle: "Professional Agreement",
    title: "Professional Registration Agreement",
    eyebrow: "Crew & Specialist Terms",
    effectiveDate: "December 2026",
    summary:
      "This Professional Registration Agreement governs pilots, cabin crew, flight instructors, and aviation specialists registering on Aestra Jets to discover and undertake flexible aviation assignments.",
    sections: [
      {
        heading: "1. Accuracy & Authenticity of Credentials",
        paragraphs: [
          "Every Aviation Professional warrants that all personal details, licences, aircraft type ratings, medical certificates, simulator/recurrent checks, logbook hours (total, PIC, SIC, multi-engine, instrument), employment history, references, and uploaded documents are genuine, accurate, unaltered, and current.",
          "Any falsification or misrepresentation of aviation credentials will result in immediate account termination and may be reported to relevant authorities where required by law.",
        ],
      },
      {
        heading: "2. Prompt Maintenance of Expiring Records",
        paragraphs: [
          "Professionals must promptly update their profile and upload renewed documents before existing licences, ratings, medical certificates, passports, or safety trainings expire. You must immediately withdraw availability for any assignment for which your legal currency, medical fitness, or rest compliance is no longer met.",
        ],
      },
      {
        heading: "3. Independent Professional Status",
        paragraphs: [
          "Registering on Aestra Jets does not establish an employment, agency, or partnership relationship with Aestra Jets. Aestra Jets does not guarantee a minimum volume of assignments, flying hours, or earnings. Professionals remain independently responsible for personal tax filings, social contributions, visas, and work authorisations applicable to their engagements.",
        ],
      },
      {
        heading: "4. Operational Safety, Fitness for Duty & FTL",
        paragraphs: [
          "Before accepting or reporting for any flight assignment, Professionals must independently confirm that they are fit for duty, free from disqualifying fatigue or impairment, compliant with Flight Duty Time Limitations (FTL), and legally authorised to operate the specified aircraft under the relevant jurisdiction.",
        ],
      },
      {
        heading: "5. Professional Conduct & Confidentiality",
        paragraphs: [
          "Business aviation demands strict discretion. Professionals agree to protect aircraft owners', passengers', and Operators' privacy — including flight schedules, passenger identities, itineraries, tail numbers, and operational briefings — and refrain from posting confidential mission details on social media or public channels.",
        ],
      },
      {
        heading: "6. Assignment Commitments & Payouts",
        paragraphs: [
          "Once a booking is confirmed, Professionals agree to report punctually according to agreed briefing instructions and communicate unavoidable emergencies immediately. Compensation is processed according to confirmed booking terms and verified settlement workflows.",
        ],
      },
      {
        heading: "7. Document Review Disclaimer",
        paragraphs: [
          "Uploading a document does not confer automatic approval. Review by Aestra Jets staff reflects marketplace onboarding status only and does not replace official authority checks, operator proficiency checks, or pre-flight clearance.",
        ],
      },
      {
        heading: "8. Contact",
        paragraphs: [
          "For support with crew verification, document updates, or assignment enquiries, contact fly@aestrajets.com.",
        ],
      },
    ],
  },

  "refund-policy": {
    slug: "refund-policy",
    shortTitle: "Payment & Refund Policy",
    title: "Payment & Refund Policy",
    eyebrow: "Commercial & Financial Controls",
    effectiveDate: "December 2026",
    summary:
      "This policy explains how assignment pricing, platform service fees, tax charges, cancellations, refunds, force majeure disruptions, and disputes are administered on Aestra Jets.",
    sections: [
      {
        heading: "1. Transparent Pricing & Transaction Confirmation",
        paragraphs: [
          "All crew assignment rates, platform service fees, applicable taxes, and currency amounts (such as INR, USD, EUR, AED, or GBP) are displayed clearly before any booking is confirmed.",
          "Payments are processed through authorised third-party payment providers (such as Razorpay or Stripe where enabled). Aestra Jets marks a payment successful exclusively upon verified server-side webhook confirmation — never on frontend redirects alone.",
        ],
      },
      {
        heading: "2. Platform Service Fees & Subscriptions",
        paragraphs: [
          "Platform matchmaking or booking service fees earned upon confirming an assignment are generally non-refundable once the booking has been confirmed and the crew member has been committed, except in cases of verified platform billing error or material breach by the counterparty.",
          "Where optional recurring subscriptions are active, charges are billed in advance and may be cancelled prior to the next renewal cycle without partial-period proration unless required by applicable law.",
        ],
      },
      {
        heading: "3. Operator-Initiated Cancellations",
        paragraphs: [
          "Because aviation professionals block confirmed dates and decline competing flight assignments, operator-initiated cancellations follow the commercial schedule agreed in the confirmed booking terms (or, where no custom schedule is attached, the following standard framework):",
        ],
        bullets: [
          "More than 14 days prior to duty reporting: Eligible for full refund of prepaid crew assignment fees, less non-recoverable payment gateway charges.",
          "7 to 14 days prior to duty reporting: Partial refund of prepaid crew fees (typically 50%) to compensate committed standby availability.",
          "Less than 7 days prior to reporting, same-day cancellations, or no-shows: Prepaid daily commitment or minimum cancellation fee may be non-refundable to protect engaged crew against immediate opportunity loss.",
        ],
      },
      {
        heading: "4. Crew-Initiated Cancellations",
        paragraphs: [
          "If a confirmed Aviation Professional cancels prior to mission commencement or fails to report (other than verified medical/safety disqualification or force majeure), any unearned prepaid crew compensation held for that unfulfilled mission will be refunded to the Operator or applied toward an approved replacement crew assignment.",
        ],
      },
      {
        heading: "5. Force Majeure & Aviation Disruptions",
        paragraphs: [
          "Where a flight is cancelled or grounded due to extraordinary circumstances beyond either party's reasonable control — including severe weather, ATC/airspace closures, sudden government restrictions, or unexpected aircraft AOG mechanical grounding — un-flown days and non-incurred positioning expenses are reconciled fairly according to documented commercial terms between the parties.",
        ],
      },
      {
        heading: "6. Refund Processing & Disputes",
        paragraphs: [
          "Approved refunds are initiated back to the original payment method through the payment provider. Settlement timing typically takes 5 to 10 business days depending on banking networks and cross-border rails.",
          "If either party disputes an invoice, cancellation fee, or assignment completion, submit a written dispute with booking reference and supporting records to fly@aestrajets.com within 7 days of the event. Aestra Jets reviews disputes objectively and maintains a full financial audit trail.",
        ],
      },
    ],
  },
};

export const LEGAL_NAV_LIST = [
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms & Conditions" },
  { slug: "cookies", label: "Cookie Policy" },
  { slug: "operator-agreement", label: "Operator Agreement" },
  { slug: "professional-agreement", label: "Professional Agreement" },
  { slug: "refund-policy", label: "Payment & Refund Policy" },
];
