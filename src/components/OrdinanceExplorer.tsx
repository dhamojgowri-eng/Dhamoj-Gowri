import { ArrowUpRight, Building, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { BAY_AREA_ORDINANCES } from "../data/ordinances";
import type { BayAreaOrdinance } from "../types/bayline";

interface OrdinanceExplorerProps {
  onVerifyWithAI: (city: string, question: string) => void;
}

const EAST_BAY_IMG = "/src/assets/images/east_bay_neighborhood_1796048334108.jpg";

function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function OrdinanceExplorer({ onVerifyWithAI }: OrdinanceExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(BAY_AREA_ORDINANCES[0].id);
  const [currentRent, setCurrentRent] = useState<number>(2600);
  const [proposedRent, setProposedRent] = useState<number>(2900);
  const [searchQuery, setSearchQuery] = useState("");
  const [countyFilter, setCountyFilter] = useState("All Counties");
  const [imgError, setImgError] = useState(false);

  const selectedOrdinance: BayAreaOrdinance =
    BAY_AREA_ORDINANCES.find((o) => o.id === selectedId) ?? BAY_AREA_ORDINANCES[0];

  const counties = useMemo(() => {
    const unique = Array.from(new Set(BAY_AREA_ORDINANCES.map((o) => o.county)));
    return ["All Counties", ...unique];
  }, []);

  const filteredOrdinances = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BAY_AREA_ORDINANCES.filter((item) => {
      const matchesCounty =
        countyFilter === "All Counties" || item.county === countyFilter;
      const matchesQuery =
        !q ||
        item.city.toLowerCase().includes(q) ||
        item.county.toLowerCase().includes(q) ||
        item.ordinanceName.toLowerCase().includes(q) ||
        item.codeCitation.toLowerCase().includes(q);
      return matchesCounty && matchesQuery;
    });
  }, [searchQuery, countyFilter]);

  // Rent cap calculator math
  const safeCurrent = Math.max(1, currentRent || 1);
  const safeProposed = Math.max(0, proposedRent || 0);
  const dollarIncrease = safeProposed - safeCurrent;
  const percentIncrease = (dollarIncrease / safeCurrent) * 100;
  const typicalMaxRent = Math.round(
    safeCurrent * (1 + selectedOrdinance.typicalCapPercent / 100)
  );
  const potentialAnnualOvercharge = Math.max(0, (safeProposed - typicalMaxRent) * 12);
  const exceedsTypicalCap = percentIncrease > selectedOrdinance.typicalCapPercent;
  const requires90DayNotice = percentIncrease > 10;

  return (
    <section
      id="rules"
      aria-labelledby="rules-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
    >
      {/* Editorial Intro + East Bay Neighborhood Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-[#E5E2DC]">
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#57534E]">
              03. Nine-County Ordinance Guide <span aria-hidden="true">·</span> Rent Cap Calculator
            </p>
            <h2
              id="rules-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]"
            >
              Compare local Bay Area rent caps and eviction rules
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#44403C] max-w-2xl">
              Crossing a single street between Oakland, Berkeley, Alameda, or unincorporated county territory changes your legal rent cap, required notice attachments, and relocation benefits. Estimate your allowable rent increase below or inspect your city’s statute.
            </p>
          </div>

          {/* Interactive Rent Cap Calculator */}
          <div className="mt-6 bg-white border border-[#E5E2DC] rounded-md p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="calc-city"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Bay Area Jurisdiction
                </label>
                <select
                  id="calc-city"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
                >
                  {BAY_AREA_ORDINANCES.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-current"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Current Monthly Rent ($)
                </label>
                <input
                  id="calc-current"
                  type="number"
                  min={100}
                  step={50}
                  value={currentRent}
                  onChange={(e) => setCurrentRent(Number(e.target.value))}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-proposed"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Proposed New Rent ($)
                </label>
                <input
                  id="calc-proposed"
                  type="number"
                  min={100}
                  step={50}
                  value={proposedRent}
                  onChange={(e) => setProposedRent(Number(e.target.value))}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
                />
              </div>
            </div>

            {/* Calculator Output Strip */}
            <div className="mt-5 pt-5 border-t border-[#EEEBE5] grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-[#57534E]">Proposed Hike</div>
                <div
                  className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                    exceedsTypicalCap ? "text-[#991B1B]" : "text-[#166534]"
                  }`}
                >
                  {percentIncrease >= 0 ? "+" : ""}
                  {percentIncrease.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[#57534E] font-mono tabular-nums">
                  {dollarIncrease >= 0 ? "+" : ""}
                  {formatUSD(dollarIncrease)}/mo
                </div>
              </div>

              <div>
                <div className="text-xs text-[#57534E]">Reference Cap</div>
                <div className="mt-1 font-mono text-lg font-medium text-[#141413] tabular-nums">
                  {selectedOrdinance.typicalCapPercent.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[#57534E] font-mono tabular-nums">
                  Max ~{formatUSD(typicalMaxRent)}/mo
                </div>
              </div>

              <div>
                <div className="text-xs text-[#57534E]">Notice Period</div>
                <div className="mt-1 font-mono text-lg font-medium text-[#141413] tabular-nums">
                  {requires90DayNotice ? "90 Days" : "30 Days"}
                </div>
                <div className="text-[11px] text-[#57534E]">CA Civil Code §827</div>
              </div>

              <div>
                <div className="text-xs text-[#57534E]">Est. Overcharge</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#141413] tabular-nums">
                  {formatUSD(potentialAnnualOvercharge)}
                  <span className="text-xs font-normal text-[#57534E]">/yr</span>
                </div>
                <div className="text-[11px] text-[#57534E]">
                  {exceedsTypicalCap ? "Above reference cap" : "Within reference cap"}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#EEEBE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-[#57534E]">
                Formula: <strong className="text-[#141413] font-medium">{selectedOrdinance.rentCapFormula}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  onVerifyWithAI(
                    selectedOrdinance.city,
                    `What is the exact current annual allowable rent increase percentage and effective date in ${selectedOrdinance.city} (${selectedOrdinance.ordinanceName}), and how do I check if my building is covered?`
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C5C] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Verify current CPI cap with live search</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="relative flex-1 min-h-[240px] rounded-md overflow-hidden border border-[#E5E2DC] bg-[#EAE6DE]">
            {!imgError ? (
              <img
                src={EAST_BAY_IMG}
                alt="Sunlit Oakland and Berkeley Craftsman apartments and multi-family residences framed by eucalyptus trees"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center bg-[#F3F1EC]">
                <Building className="w-8 h-8 text-[#0F4C5C] mb-2" aria-hidden="true" />
                <p className="font-serif text-base text-[#141413]">East Bay & Peninsula Housing</p>
              </div>
            )}
          </div>
          <p className="mt-2.5 text-xs text-[#57534E] font-serif italic">
            East Bay residential flats overlooking the bay — municipal protection tiers depend on city boundaries and building occupancy dates.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city, county, or municipal code..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] placeholder:text-[#8A847A] focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <label htmlFor="county-filter" className="text-xs font-medium text-[#57534E] shrink-0">
            County:
          </label>
          <select
            id="county-filter"
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value)}
            className="h-10 px-3 text-xs font-medium bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
          >
            {counties.map((county) => (
              <option key={county} value={county}>
                {county}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scannable Municipal Ordinance Table + Selected Detail */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E5E2DC] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E2DC] bg-[#FAF9F6] text-xs font-semibold text-[#57534E]">
                  <th className="py-3 px-4">Jurisdiction</th>
                  <th className="py-3 px-4">Rent Cap Formula</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Ref. Cap</th>
                  <th className="py-3 px-4">Statutory Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEBE5] text-sm">
                {filteredOrdinances.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-sm text-[#57534E]">
                      No Bay Area jurisdictions match “{searchQuery}”. Try clearing the search or checking California AB 1482.
                    </td>
                  </tr>
                ) : (
                  filteredOrdinances.map((item) => {
                    const isSelected = item.id === selectedOrdinance.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#F2F7F8]"
                            : "hover:bg-[#FAF9F6]"
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#141413]">{item.city}</div>
                          <div className="text-xs text-[#57534E]">{item.county}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#292524] leading-relaxed">
                          {item.rentCapFormula}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-[#0F4C5C] tabular-nums whitespace-nowrap">
                          {item.typicalCapPercent.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#57534E] whitespace-nowrap">
                          {item.codeCitation}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected City Statute Detail Panel */}
        <div className="lg:col-span-4 bg-white border border-[#E5E2DC] rounded-md p-6 space-y-5">
          <div>
            <div className="text-xs text-[#57534E]">
              {selectedOrdinance.county} · {selectedOrdinance.protectionTier}
            </div>
            <h3 className="mt-1 font-serif text-2xl font-medium text-[#141413]">
              {selectedOrdinance.city}
            </h3>
            <div className="mt-1 font-mono text-xs text-[#0F4C5C]">
              {selectedOrdinance.ordinanceName} ({selectedOrdinance.codeCitation})
            </div>
          </div>

          <dl className="divide-y divide-[#EEEBE5] text-sm">
            <div className="py-3">
              <dt className="text-xs font-semibold text-[#141413]">Covered Units</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#44403C]">
                {selectedOrdinance.coveredBuildCutoff}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-semibold text-[#141413]">Just Cause Eviction Rules</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#44403C]">
                {selectedOrdinance.justCauseSummary}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-semibold text-[#141413]">Relocation Assistance</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#44403C]">
                {selectedOrdinance.relocationSummary}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-semibold text-[#141413]">Critical Local Rule</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#44403C]">
                {selectedOrdinance.keyRequirement}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-semibold text-[#141413]">Rent Board & Legal Aid</dt>
              <dd className="mt-1 text-xs text-[#44403C] space-y-1">
                <div>
                  {selectedOrdinance.agencyName} ·{" "}
                  <span className="font-mono tabular-nums">{selectedOrdinance.agencyPhone}</span>
                </div>
                <div>
                  {selectedOrdinance.legalAidName} ·{" "}
                  <span className="font-mono tabular-nums">{selectedOrdinance.legalAidPhone}</span>
                </div>
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() =>
              onVerifyWithAI(
                selectedOrdinance.city,
                `Explain the latest tenant protections, annual rent increase rules, and how to file a tenant petition in ${selectedOrdinance.city}.`
              )
            }
            className="w-full py-2.5 px-4 text-xs font-medium text-white bg-[#0F4C5C] rounded-md hover:bg-[#0B3B48] transition-colors cursor-pointer"
          >
            Ask Grounded AI About {selectedOrdinance.city}
          </button>
        </div>
      </div>
    </section>
  );
}
