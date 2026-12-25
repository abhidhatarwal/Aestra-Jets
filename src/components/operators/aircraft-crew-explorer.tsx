"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Plane, Users, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { SpotlightCard } from "@/components/motion/motion-primitives";

interface AircraftModelSpec {
  id: string;
  name: string;
  manufacturer: string;
  typicalRange: string;
  typicalDuration: string;
  passengers: string;
  captains: number;
  firstOfficers: number;
  cabinCrew: string;
  augmentationNote: string;
  requiredDocs: string[];
  typicalRatings: string[];
}

interface AircraftCategorySpec {
  id: string;
  label: string;
  shortLabel: string;
  summary: string;
  models: AircraftModelSpec[];
}

const AIRCRAFT_CATEGORIES: AircraftCategorySpec[] = [
  {
    id: "light",
    label: "Light Jets",
    shortLabel: "Light",
    summary: "Agile regional and short-field operations with lean two-pilot flight decks.",
    models: [
      {
        id: "phenom-300e",
        name: "Phenom 300E",
        manufacturer: "Embraer",
        typicalRange: "2,010 nm",
        typicalDuration: "Up to 4.5 hrs",
        passengers: "6–9 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "Optional",
        augmentationNote: "Standard two-pilot crew; optional cabin attendant for VIP hospitality.",
        requiredDocs: [
          "Valid ATPL / CPL with IR & Multi-Engine",
          "EMB-505 Type Rating & Recent Proficiency Check",
          "Class 1 Medical Certificate",
          "English Proficiency (ICAO Level 4+)",
        ],
        typicalRatings: ["EMB-505", "Multi-Engine", "RVSM / PBN"],
      },
      {
        id: "citation-cj4",
        name: "Citation CJ4 Gen2",
        manufacturer: "Cessna",
        typicalRange: "2,165 nm",
        typicalDuration: "Up to 4.5 hrs",
        passengers: "6–8 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "Optional",
        augmentationNote: "Frequently operated two-pilot under corporate SOPs and charter rules.",
        requiredDocs: [
          "Valid ATPL / CPL with IR & Multi-Engine",
          "CE-525C Type Rating & Recurrent Sim Check",
          "Class 1 Medical Certificate",
          "Government-Issued Identity / Passport",
        ],
        typicalRatings: ["CE-525C", "High Altitude", "PBN / RNP"],
      },
    ],
  },
  {
    id: "midsize",
    label: "Midsize & Super-Midsize",
    shortLabel: "Midsize",
    summary: "Coast-to-coast and regional international missions balancing comfort and efficiency.",
    models: [
      {
        id: "challenger-350",
        name: "Challenger 350 / 3500",
        manufacturer: "Bombardier",
        typicalRange: "3,200 nm",
        typicalDuration: "Up to 7 hrs",
        passengers: "8–10 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "1 Recommended",
        augmentationNote: "Standard flight deck plus one safety-trained VIP cabin crew member.",
        requiredDocs: [
          "Valid ATPL with CL-30 Type Rating",
          "Recurrent Simulator / OPC & LPC Validity",
          "Class 1 Medical & Dangerous Goods Cert",
          "Cabin Safety & First Aid (for Cabin Crew)",
        ],
        typicalRatings: ["CL-30", "ETOPS (where applicable)", "MNPS / NAT HLA"],
      },
      {
        id: "citation-latitude",
        name: "Citation Latitude",
        manufacturer: "Cessna",
        typicalRange: "2,700 nm",
        typicalDuration: "Up to 6 hrs",
        passengers: "7–9 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "Optional / 1",
        augmentationNote: "Dedicated flight attendant commonly requested on executive charter rotations.",
        requiredDocs: [
          "Valid ATPL / CPL with CE-680A Type Rating",
          "Recent Flight Currency & Recurrent Training",
          "Class 1 Medical Certificate",
          "Emergency Procedures & CRM Currency",
        ],
        typicalRatings: ["CE-680A", "RVSM", "CPDLC"],
      },
      {
        id: "praetor-600",
        name: "Praetor 600",
        manufacturer: "Embraer",
        typicalRange: "4,018 nm",
        typicalDuration: "Up to 8 hrs",
        passengers: "8–12 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "1 Recommended",
        augmentationNote: "Extended regional sectors may require crew rest planning per duty rules.",
        requiredDocs: [
          "Valid ATPL with EMB-550 Type Rating",
          "Class 1 Medical & Recurrent Sim Check",
          "NAT HLA / Oceanic Procedures (international)",
          "VIP Service & First Aid (for Cabin Crew)",
        ],
        typicalRatings: ["EMB-550", "Steep Approach", "Oceanic"],
      },
    ],
  },
  {
    id: "heavy",
    label: "Heavy Jets",
    shortLabel: "Heavy",
    summary: "Intercontinental stand-up cabins with full galley service and dedicated cabin crew.",
    models: [
      {
        id: "challenger-650",
        name: "Challenger 650",
        manufacturer: "Bombardier",
        typicalRange: "4,000 nm",
        typicalDuration: "Up to 9 hrs",
        passengers: "10–12 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "1–2 Crew",
        augmentationNote: "May require augmented 3-pilot crew depending on block time & FTL rules.",
        requiredDocs: [
          "Valid ATPL with CL-604/605/650 Type Rating",
          "Recurrent LPC/OPC & Line Check Currency",
          "Class 1 Medical & Valid Passport/Visas",
          "Cabin Safety, SEP & First Aid Certification",
        ],
        typicalRatings: ["CL-604 / 650", "NAT HLA", "CPDLC / ADS-C"],
      },
      {
        id: "falcon-2000lxs",
        name: "Falcon 2000LXS",
        manufacturer: "Dassault",
        typicalRange: "4,000 nm",
        typicalDuration: "Up to 8.5 hrs",
        passengers: "8–10 pax",
        captains: 1,
        firstOfficers: 1,
        cabinCrew: "1–2 Crew",
        augmentationNote: "Standard crew of two pilots and one to two corporate flight attendants.",
        requiredDocs: [
          "Valid ATPL with DA-2000EX EASy Type Rating",
          "Class 1 Medical & Recurrent Sim Record",
          "High-Elevation / Steep Approach (if required)",
          "Cabin Crew SEP & Food Hygiene Training",
        ],
        typicalRatings: ["DA-2000 EASy", "Steep Approach", "Oceanic"],
      },
    ],
  },
  {
    id: "ultra",
    label: "Ultra-Long Range",
    shortLabel: "Ultra-Long",
    summary: "Flagship non-stop global missions requiring augmented flight decks and senior purser teams.",
    models: [
      {
        id: "g650er",
        name: "Gulfstream G650ER",
        manufacturer: "Gulfstream",
        typicalRange: "7,500 nm",
        typicalDuration: "Up to 15+ hrs",
        passengers: "13–16 pax",
        captains: 2,
        firstOfficers: 1,
        cabinCrew: "2–3 Crew",
        augmentationNote: "Ultra-long sectors require augmented flight deck (3–4 pilots) and rest bunks per FTL.",
        requiredDocs: [
          "Valid ATPL with GV-S / G650 Type Rating",
          "Oceanic, Polar & ETOPS Experience Logs",
          "Class 1 Medical, Recurrent Sim & Visas",
          "Senior Cabin Purser SEP, Medical & VIP Service",
        ],
        typicalRatings: ["G650 / GVII", "Polar Ops", "CPDLC / FANS 1/A"],
      },
      {
        id: "global-7500",
        name: "Global 7500",
        manufacturer: "Bombardier",
        typicalRange: "7,700 nm",
        typicalDuration: "Up to 16 hrs",
        passengers: "14–17 pax",
        captains: 2,
        firstOfficers: 1,
        cabinCrew: "2–3 Crew",
        augmentationNote: "Augmented flight crew mandatory for extended duty periods; dedicated senior cabin team.",
        requiredDocs: [
          "Valid ATPL with BD-700-2A12 Type Rating",
          "Recurrent OPC/LPC & Oceanic Procedures",
          "Class 1 Medical & Global Entry / Crew Visas",
          "Cabin Safety, Aviation First Aid & Silver Service",
        ],
        typicalRatings: ["BD-700-2A12", "NAT HLA", "FANS 1/A+"],
      },
      {
        id: "falcon-8x",
        name: "Falcon 8X",
        manufacturer: "Dassault",
        typicalRange: "6,450 nm",
        typicalDuration: "Up to 14 hrs",
        passengers: "12–16 pax",
        captains: 2,
        firstOfficers: 1,
        cabinCrew: "2 Crew",
        augmentationNote: "Augmented 3-pilot flight deck typically deployed on sectors exceeding 10 hours.",
        requiredDocs: [
          "Valid ATPL with Falcon 7X/8X Type Rating",
          "Class 1 Medical & Recent Recurrent Check",
          "Steep Approach / Special Airport Briefings",
          "Cabin Crew SEP, First Aid & VIP Protocol",
        ],
        typicalRatings: ["DA-7X / 8X", "Steep Approach", "Oceanic"],
      },
    ],
  },
];

const VALID_CLASSES = new Set(AIRCRAFT_CATEGORIES.map((c) => c.id));

export function AircraftCrewExplorer({
  eyebrow = "Interactive Guide",
  heading = "Aircraft & Crew Complement Explorer",
  description = "Select an aircraft class and representative airframe to preview typical crew composition, documentation checklists, and ratings required for dispatch.",
  disclaimer = "Indicative guide only. Final flight-time limitations, augmentation, licence validation, and operational approvals remain the responsibility of the operating certificate holder.",
}: {
  eyebrow?: string;
  heading?: string;
  description?: string;
  disclaimer?: string;
}) {
  const searchParams = useSearchParams();
  const classParam = searchParams.get("class") || "";
  const initialClass = VALID_CLASSES.has(classParam) ? classParam : "midsize";

  const [catId, setCatId] = useState<string>(initialClass);
  const [modelId, setModelId] = useState<string>(
    (AIRCRAFT_CATEGORIES.find((c) => c.id === initialClass) || AIRCRAFT_CATEGORIES[0]).models[0].id
  );

  useEffect(() => {
    const param = searchParams.get("class") || "";
    if (VALID_CLASSES.has(param)) {
      setCatId(param);
      const nextCat = AIRCRAFT_CATEGORIES.find((c) => c.id === param);
      if (nextCat && nextCat.models.length > 0) setModelId(nextCat.models[0].id);
    }
  }, [searchParams]);

  const activeCategory = AIRCRAFT_CATEGORIES.find((c) => c.id === catId) || AIRCRAFT_CATEGORIES[0];
  const activeModel =
    activeCategory.models.find((m) => m.id === modelId) || activeCategory.models[0];

  function selectCategory(id: string) {
    setCatId(id);
    const nextCat = AIRCRAFT_CATEGORIES.find((c) => c.id === id);
    if (nextCat && nextCat.models.length > 0) setModelId(nextCat.models[0].id);
  }

  return (
    <section id="crew-explorer" className="scroll-mt-24 space-y-6 sm:space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-light text-ivory tracking-[-0.02em]">
            {heading}
          </h2>
          <p className="text-sm text-ivory-muted max-w-xl leading-relaxed">{description}</p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {AIRCRAFT_CATEGORIES.map((cat) => {
          const active = cat.id === activeCategory.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => selectCategory(cat.id)}
              className={cn(
                "relative px-4 py-3 text-left rounded-[4px] border transition-colors overflow-hidden",
                active
                  ? "border-gold-antique text-gold-champagne"
                  : "border-border-subtle bg-forest-deep text-ivory-muted hover:text-ivory hover:border-gold-antique/45"
              )}
            >
              {active && (
                <motion.span
                  layoutId="aircraft-class-indicator"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 bg-gradient-to-b from-emerald-dark to-forest-rich"
                  aria-hidden="true"
                />
              )}
              <div className="relative z-10">
                <p className="text-[10px] uppercase tracking-[0.18em] text-gold-metallic/80">
                  Class
                </p>
                <p className="font-serif text-lg sm:text-xl mt-0.5 leading-tight">{cat.shortLabel}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Explorer Panel */}
      <SpotlightCard className="luxury-frame bg-gradient-to-br from-emerald-dark via-forest-rich to-forest-deep p-5 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
        {/* Model Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
              {activeCategory.label}
            </p>
            <p className="text-xs sm:text-sm text-ivory-muted">{activeCategory.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {activeCategory.models.map((m) => {
              const isSelected = m.id === activeModel.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModelId(m.id)}
                  className={cn(
                    "relative px-3.5 py-2 text-xs rounded-[4px] border transition-colors whitespace-nowrap overflow-hidden",
                    isSelected
                      ? "border-gold-antique text-forest-deep font-semibold"
                      : "border-border-subtle bg-forest-deep/70 text-ivory-muted hover:text-ivory hover:border-gold-antique/45"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="aircraft-model-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-gold-antique"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Model Breakdown */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeCategory.id}-${activeModel.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8"
          >
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-ivory-subtle">
                {activeModel.manufacturer}
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl text-ivory mt-1">
                {activeModel.name}
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="border border-border-subtle bg-forest-deep/75 p-3.5 rounded-[2px]">
                <Plane className="w-4 h-4 text-gold-metallic mb-2" />
                <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">Range</p>
                <p className="text-sm sm:text-base text-ivory font-medium tabular-nums mt-0.5">
                  {activeModel.typicalRange}
                </p>
              </div>
              <div className="border border-border-subtle bg-forest-deep/75 p-3.5 rounded-[2px]">
                <Clock className="w-4 h-4 text-gold-metallic mb-2" />
                <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">Endurance</p>
                <p className="text-sm sm:text-base text-ivory font-medium tabular-nums mt-0.5">
                  {activeModel.typicalDuration}
                </p>
              </div>
              <div className="border border-border-subtle bg-forest-deep/75 p-3.5 rounded-[2px]">
                <Users className="w-4 h-4 text-gold-metallic mb-2" />
                <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">Cabin</p>
                <p className="text-sm sm:text-base text-ivory font-medium tabular-nums mt-0.5">
                  {activeModel.passengers}
                </p>
              </div>
            </div>

            <div className="border border-gold-antique/35 bg-forest-deep/80 p-4 sm:p-5 rounded-[2px] space-y-3">
              <p className="text-[10px] uppercase tracking-[0.18em] text-gold-champagne font-semibold">
                Typical Crew Complement
              </p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-2xl sm:text-3xl font-light text-ivory tabular-nums">
                    {activeModel.captains}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-muted mt-0.5">
                    Captain{activeModel.captains > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="border-x border-border-subtle/80">
                  <p className="text-2xl sm:text-3xl font-light text-ivory tabular-nums">
                    {activeModel.firstOfficers}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-muted mt-0.5">
                    First Officer{activeModel.firstOfficers > 1 ? "s" : ""}
                  </p>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-medium text-gold-champagne mt-2 leading-tight">
                    {activeModel.cabinCrew}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ivory-muted mt-1">
                    Cabin Crew
                  </p>
                </div>
              </div>
              <p className="text-xs text-ivory-subtle border-t border-border-subtle/70 pt-3 leading-relaxed">
                {activeModel.augmentationNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gold-champagne">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <p className="text-[10px] uppercase tracking-[0.18em] font-semibold">
                  Standard Verification Checklist
                </p>
              </div>
              <ul className="space-y-2.5 text-sm text-ivory-muted">
                {activeModel.requiredDocs.map((doc) => (
                  <li key={doc} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-[0.16em] text-ivory-subtle mb-2">
                  Key Endorsements &amp; Operational Tags
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeModel.typicalRatings.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 rounded-[2px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border-subtle">
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/register?role=operator" className="aestra-btn-primary sm:flex-1 justify-center">
                  Request {activeModel.name} Crew
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link href="/register?role=professional" className="aestra-btn-secondary sm:flex-1 justify-center">
                  Join as Type-Rated Crew
                </Link>
              </div>
              <p className="text-[11px] text-ivory-subtle leading-relaxed">
                {disclaimer}
              </p>
            </div>
          </div>
        </motion.div>
        </AnimatePresence>
      </SpotlightCard>
    </section>
  );
}
