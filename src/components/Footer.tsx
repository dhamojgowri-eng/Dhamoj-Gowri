export function Footer() {
  return (
    <footer className="border-t border-[#E5E2DC] bg-[#F3F1EC] text-[#44403C] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-[#DEDAD2]">
          <div className="lg:col-span-5 space-y-3">
            <div className="font-serif text-xl font-semibold text-[#141413]">Bayline</div>
            <p className="text-sm leading-relaxed text-[#57534E] max-w-md">
              Built for tenants, multilingual families, and housing counselors across the nine-county San Francisco Bay Area. Bayline audits notices against municipal ordinances and California statutes to support informed community self-advocacy.
            </p>
            <p className="text-xs leading-relaxed text-[#57534E] pt-1">
              Legal Information Notice: Bayline provides educational legal information and document analysis, not attorney-client legal representation. If you have received a court summons (Unlawful Detainer) or 3-day eviction notice, contact a Bay Area legal aid attorney immediately.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-[#141413] mb-3">
                Bay Area Legal Aid Hotlines
              </h3>
              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="font-medium text-[#141413]">Bay Area Legal Aid (Regional)</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (800) 551-5554 · baylegal.org
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#141413]">Eviction Defense Collaborative (SF)</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (415) 659-9184 · evictiondefense.org
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#141413]">Centro Legal de la Raza (East Bay)</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (510) 437-1554 · centrolegal.org
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#141413]">Law Foundation of Silicon Valley</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (408) 280-2424 · lawfoundation.org
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#141413] mb-3">
                Municipal Rent Boards
              </h3>
              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="font-medium text-[#141413]">San Francisco Rent Board</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (415) 252-4600 · sf.gov/rentboard
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#141413]">Oakland Rent Adjustment Program</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (510) 238-3721 · oaklandca.gov
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#141413]">Berkeley Rent Stabilization Board</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (510) 981-7368 · rentboard.berkeleyca.gov
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-[#141413]">San José Housing Department</dt>
                  <dd className="text-xs text-[#57534E] font-mono tabular-nums">
                    (408) 975-4480 · sanjoseca.gov
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>Bayline · San Francisco Bay Area Community Housing Resource</span>
          <span>Alameda · Contra Costa · Marin · Napa · San Francisco · San Mateo · Santa Clara · Solano · Sonoma</span>
        </div>
      </div>
    </footer>
  );
}
