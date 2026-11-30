import { ArrowRight, Building2 } from "lucide-react";
import { useState } from "react";
import type { ActiveSection } from "../types/bayline";

interface HeroSectionProps {
  onNavigate: (section: ActiveSection) => void;
}

const HERO_IMAGE_SRC = "/src/assets/images/hero_bay_area_homes_1796048339972.jpg";

const CIVIC_METRICS = [
  {
    value: "9",
    label: "Bay Area Counties",
    detail: "San Francisco to Santa Clara and Sonoma",
  },
  {
    value: "11",
    label: "Ordinances Indexed",
    detail: "Local rent boards plus CA AB 1482 & SB 567",
  },
  {
    value: "5",
    label: "Community Languages",
    detail: "English, Español, 中文, Tiếng Việt, Tagalog",
  },
  {
    value: "21-Day",
    label: "Statutory Checks",
    detail: "Deposits, rent caps, notice periods & just cause",
  },
];

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="border-b border-[#E5E2DC] bg-[#F8F7F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Two-column editorial split with equal-height alignment */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#57534E]">
                Nine-County San Francisco Bay Area <span aria-hidden="true">·</span> Multilingual Tenant Rights AI
              </p>

              <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.08] tracking-tight text-[#141413] font-medium">
                Know whether your housing notice is lawful before you respond.
              </h1>

              <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-[#44403C] max-w-xl">
                Bay Area renters live across a patchwork of local rent boards, CPI caps, and California eviction rules. Upload a photo, PDF, or text of any rent increase, 3-day notice, or deposit deduction for a clause-by-clause audit and ready-to-send formal response.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E5E2DC] flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate("analyzer")}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#0F4C5C] rounded-md hover:bg-[#0B3B48] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C5C]"
              >
                <span>Audit a Housing Notice</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("rules")}
                className="text-sm font-medium text-[#141413] underline underline-offset-4 decoration-[#A8A29E] hover:decoration-[#0F4C5C] hover:text-[#0F4C5C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Compare Bay Area City Rent Caps
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[260px] lg:min-h-[360px] rounded-md overflow-hidden border border-[#E5E2DC] bg-[#EAE6DE]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="San Francisco hillside Victorian and Edwardian apartment buildings overlooking the bay in morning coastal light"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover lg:h-full"
                />
              ) : (
                <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EAE6DE] to-[#DFDAD0]">
                  <Building2 className="w-10 h-10 text-[#0F4C5C] mb-3" aria-hidden="true" />
                  <p className="font-serif text-lg text-[#141413]">San Francisco Bay Area Housing</p>
                  <p className="text-xs text-[#57534E] mt-1">Nine-county municipal tenant protections</p>
                </div>
              )}
            </div>
            <p className="mt-2.5 text-xs text-[#57534E] font-serif italic">
              San Francisco, Oakland, Berkeley, San José, and Peninsula multi-unit housing — governed by distinct local rent caps and Just Cause protections.
            </p>
          </div>
        </div>

        {/* Full-width 4-column civic reference strip below the hero split */}
        <div className="mt-10 pt-8 border-t border-[#E5E2DC] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {CIVIC_METRICS.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-mono text-2xl sm:text-3xl font-medium text-[#141413] tabular-nums">
                {item.value}
              </div>
              <div className="text-sm font-semibold text-[#141413]">{item.label}</div>
              <p className="text-xs text-[#57534E] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
