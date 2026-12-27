"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface AircraftModelSpec {
  id: string;
  name: string;
  manufacturer: string;
  range: string;
  endurance: string;
  passengers: string;
  crewSummary: string;
  ratings: string[];
  docs: string[];
}

interface AircraftCategorySpec {
  id: "light" | "midsize" | "heavy" | "ultra";
  shortLabel: string;
  models: AircraftModelSpec[];
}

const AIRCRAFT_DATA: AircraftCategorySpec[] = [
  {
    id: "light",
    shortLabel: "Light Jets",
    models: [
      {
        id: "phenom-300e",
        name: "Phenom 300E",
        manufacturer: "Embraer",
        range: "2,010 nm",
        endurance: "4.5 hrs",
        passengers: "6-9 pax",
        crewSummary: "1 Captain · 1 First Officer · Optional Cabin Crew",
        ratings: ["EMB-505", "Multi-Engine", "RVSM / PBN"],
        docs: [
          "Valid ATPL or CPL with IR and Multi-Engine",
          "EMB-505 type rating and proficiency check",
          "Class 1 medical certificate",
          "ICAO English Level 4+",
        ],
      },
      {
        id: "citation-cj4",
        name: "Citation CJ4 Gen2",
        manufacturer: "Cessna",
        range: "2,165 nm",
        endurance: "4.5 hrs",
        passengers: "6-8 pax",
        crewSummary: "1 Captain · 1 First Officer · Optional Cabin Crew",
        ratings: ["CE-525C", "High Altitude", "PBN / RNP"],
        docs: [
          "Valid ATPL or CPL with IR and Multi-Engine",
          "CE-525C type rating and recurrent sim check",
          "Class 1 medical certificate",
          "Passport or government ID",
        ],
      },
    ],
  },
  {
    id: "midsize",
    shortLabel: "Midsize Jets",
    models: [
      {
        id: "challenger-350",
        name: "Challenger 350",
        manufacturer: "Bombardier",
        range: "3,200 nm",
        endurance: "7 hrs",
        passengers: "8-10 pax",
        crewSummary: "1 Captain · 1 First Officer · 1 Cabin Crew",
        ratings: ["CL-30", "NAT HLA", "RVSM"],
        docs: [
          "Valid ATPL with CL-30 type rating",
          "Current OPC and LPC simulator checks",
          "Class 1 medical and dangerous goods cert",
          "Cabin safety and first aid (cabin crew)",
        ],
      },
      {
        id: "citation-latitude",
        name: "Citation Latitude",
        manufacturer: "Cessna",
        range: "2,700 nm",
        endurance: "6 hrs",
        passengers: "7-9 pax",
        crewSummary: "1 Captain · 1 First Officer · Optional Cabin Crew",
        ratings: ["CE-680A", "RVSM", "CPDLC"],
        docs: [
          "Valid ATPL or CPL with CE-680A type rating",
          "Recent currency and recurrent training",
          "Class 1 medical certificate",
          "Emergency procedures and CRM currency",
        ],
      },
      {
        id: "praetor-600",
        name: "Praetor 600",
        manufacturer: "Embraer",
        range: "4,018 nm",
        endurance: "8 hrs",
        passengers: "8-12 pax",
        crewSummary: "1 Captain · 1 First Officer · 1 Cabin Crew",
        ratings: ["EMB-550", "Steep Approach", "Oceanic"],
        docs: [
          "Valid ATPL with EMB-550 type rating",
          "Class 1 medical and recurrent sim check",
          "NAT HLA / oceanic procedures",
          "VIP service and first aid (cabin crew)",
        ],
      },
    ],
  },
  {
    id: "heavy",
    shortLabel: "Heavy Jets",
    models: [
      {
        id: "challenger-650",
        name: "Challenger 650",
        manufacturer: "Bombardier",
        range: "4,000 nm",
        endurance: "9 hrs",
        passengers: "10-12 pax",
        crewSummary: "2-3 Pilots · 1-2 Cabin Crew",
        ratings: ["CL-604 / 650", "NAT HLA", "CPDLC"],
        docs: [
          "Valid ATPL with CL-604/605/650 type rating",
          "Recurrent LPC/OPC and line check currency",
          "Class 1 medical and valid passport/visas",
          "SEP and aviation first aid (cabin crew)",
        ],
      },
      {
        id: "falcon-2000lxs",
        name: "Falcon 2000LXS",
        manufacturer: "Dassault",
        range: "4,000 nm",
        endurance: "8.5 hrs",
        passengers: "8-10 pax",
        crewSummary: "2 Pilots · 1-2 Cabin Crew",
        ratings: ["DA-2000 EASy", "Steep Approach", "Oceanic"],
        docs: [
          "Valid ATPL with DA-2000EX EASy type rating",
          "Class 1 medical and recurrent sim record",
          "Special airport briefings if required",
          "SEP and food hygiene (cabin crew)",
        ],
      },
    ],
  },
  {
    id: "ultra",
    shortLabel: "Ultra-Long Range",
    models: [
      {
        id: "g650er",
        name: "Gulfstream G650ER",
        manufacturer: "Gulfstream",
        range: "7,500 nm",
        endurance: "15+ hrs",
        passengers: "13-16 pax",
        crewSummary: "2 Captains · 1 First Officer · 2-3 Cabin Crew",
        ratings: ["G650 / GVII", "Polar Ops", "FANS 1/A"],
        docs: [
          "Valid ATPL with G650 type rating",
          "Oceanic, polar, and ETOPS logs",
          "Class 1 medical, recurrent sim, and visas",
          "Senior purser SEP and VIP service",
        ],
      },
      {
        id: "global-7500",
        name: "Global 7500",
        manufacturer: "Bombardier",
        range: "7,700 nm",
        endurance: "16 hrs",
        passengers: "14-17 pax",
        crewSummary: "2 Captains · 1 First Officer · 2-3 Cabin Crew",
        ratings: ["BD-700-2A12", "NAT HLA", "FANS 1/A+"],
        docs: [
          "Valid ATPL with BD-700-2A12 type rating",
          "Recurrent OPC/LPC and oceanic procedures",
          "Class 1 medical and crew visas",
          "SEP, first aid, and silver service",
        ],
      },
      {
        id: "falcon-8x",
        name: "Falcon 8X",
        manufacturer: "Dassault",
        range: "6,450 nm",
        endurance: "14 hrs",
        passengers: "12-16 pax",
        crewSummary: "2 Captains · 1 First Officer · 2 Cabin Crew",
        ratings: ["DA-7X / 8X", "Steep Approach", "Oceanic"],
        docs: [
          "Valid ATPL with Falcon 7X/8X type rating",
          "Class 1 medical and recent recurrent check",
          "Special airport briefings if applicable",
          "SEP, first aid, and VIP protocol",
        ],
      },
    ],
  },
];

const VALID_CLASSES = new Set(AIRCRAFT_DATA.map((c) => c.id));

export interface ShowcaseItem {
  id: "light" | "midsize" | "heavy" | "ultra";
  title: string;
  examples: string;
  crew: string;
  imageUrl: string;
}

export function AircraftCrewExplorer({
  showcase,
  disclaimer = "Indicative guide only. Final flight-time limits, augmentation, and operational approvals remain with the operator.",
}: {
  showcase: ShowcaseItem[];
  disclaimer?: string;
}) {
  const searchParams = useSearchParams();
  const classParam = searchParams.get("class") || "";
  const initialClass = VALID_CLASSES.has(classParam as AircraftCategorySpec["id"])
    ? (classParam as AircraftCategorySpec["id"])
    : "midsize";

  const [catId, setCatId] = useState<AircraftCategorySpec["id"]>(initialClass);
  const [modelId, setModelId] = useState<string>(
    (AIRCRAFT_DATA.find((c) => c.id === initialClass) || AIRCRAFT_DATA[0]).models[0].id
  );

  useEffect(() => {
    const param = searchParams.get("class") || "";
    if (VALID_CLASSES.has(param as AircraftCategorySpec["id"])) {
      const nextId = param as AircraftCategorySpec["id"];
      setCatId(nextId);
      const nextCat = AIRCRAFT_DATA.find((c) => c.id === nextId);
      if (nextCat?.models[0]) setModelId(nextCat.models[0].id);
    }
  }, [searchParams]);

  const activeCategory = AIRCRAFT_DATA.find((c) => c.id === catId) || AIRCRAFT_DATA[0];
  const activeModel =
    activeCategory.models.find((m) => m.id === modelId) || activeCategory.models[0];

  function selectClass(id: AircraftCategorySpec["id"]) {
    setCatId(id);
    const nextCat = AIRCRAFT_DATA.find((c) => c.id === id);
    if (nextCat?.models[0]) setModelId(nextCat.models[0].id);
  }

  return (
    <div className="space-y-10">
      {/* 4 sleek selectable photo cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {showcase.map((ac) => {
          const active = ac.id === catId;
          return (
            <button
              key={ac.id}
              type="button"
              onClick={() => selectClass(ac.id)}
              className={cn(
                "group relative h-44 sm:h-52 lg:h-56 w-full text-left overflow-hidden rounded-[6px] bg-[#0b1a12] border transition-all",
                active
                  ? "border-gold-antique/75 ring-1 ring-gold-antique/30"
                  : "border-ivory/[0.08] opacity-75 hover:opacity-100 hover:border-ivory/25"
              )}
            >
              <Image
                src={ac.imageUrl || "/images/hero-jet.jpg"}
                alt={ac.title}
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 space-y-0.5">
                <p
                  className={cn(
                    "text-sm sm:text-base font-medium transition-colors",
                    active ? "text-gold-champagne" : "text-ivory"
                  )}
                >
                  {ac.title}
                </p>
                <p className="text-[11px] text-ivory/70 truncate">{ac.examples}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Minimal airframe tabs + clean spec sheet */}
      <section id="crew-explorer" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-ivory/10">
          {activeCategory.models.map((m) => {
            const isSelected = m.id === activeModel.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setModelId(m.id)}
                className={cn(
                  "relative pb-3 text-sm transition-colors whitespace-nowrap",
                  isSelected
                    ? "text-ivory font-medium"
                    : "text-ivory-muted hover:text-ivory"
                )}
              >
                {m.name}
                {isSelected && (
                  <motion.span
                    layoutId="aircraft-model-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gold-antique"
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeCategory.id}-${activeModel.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
          >
            {/* Left: Model, inline metrics & ratings */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <p className="text-xs text-ivory-subtle">{activeModel.manufacturer}</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-0.5">
                  {activeModel.name}
                </h2>
              </div>

              <p className="text-sm text-ivory-muted tabular-nums">
                {activeModel.range} &middot; {activeModel.endurance} &middot; {activeModel.passengers}
              </p>

              <p className="text-sm text-ivory pt-1">{activeModel.crewSummary}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                {activeModel.ratings.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 text-[11px] text-gold-champagne border border-gold-antique/30 bg-gold-antique/[0.06] rounded-[4px]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Compact 4-line checklist */}
            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-medium text-gold-metallic">Required Checks</p>
              <ul className="space-y-2 text-sm text-ivory-muted">
                {activeModel.docs.map((doc) => (
                  <li key={doc} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Clean action footer */}
        <div className="pt-6 border-t border-ivory/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/register?role=operator" className="aestra-btn-primary">
                Request {activeModel.name} Crew <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/register?role=professional" className="aestra-btn-secondary">
                Join as Crew
              </Link>
            </div>
            <p className="text-[11px] text-ivory-subtle max-w-sm sm:text-right leading-relaxed">
              {disclaimer}
            </p>
          </div>
          <p className="text-xs text-ivory-muted">
            Operating another type? Request any business aviation airframe during onboarding.
          </p>
        </div>
      </section>
    </div>
  );
}
