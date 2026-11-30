import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Printer,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BAY_AREA_CITIES_SELECT } from "../data/ordinances";
import {
  LANGUAGE_OPTIONS,
  type DraftLetterResult,
  type LanguageCode,
  type NoticeAnalysisResult,
} from "../types/bayline";

interface LetterDrafterProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  analysis: NoticeAnalysisResult | null;
}

const LETTER_TYPES = [
  "Contest Unlawful Rent Increase",
  "Security Deposit Return Demand",
  "Just Cause & Eviction Defense Inquiry",
  "Habitability & Repair Request",
  "Notice Period & Disclosure Clarification",
];

export function LetterDrafter({
  language,
  onLanguageChange,
  analysis,
}: LetterDrafterProps) {
  const [letterType, setLetterType] = useState(LETTER_TYPES[0]);
  const [city, setCity] = useState("San Francisco");
  const [tenantName, setTenantName] = useState("");
  const [tenantAddress, setTenantAddress] = useState("");
  const [landlordName, setLandlordName] = useState("");
  const [currentRent, setCurrentRent] = useState("");
  const [issueSummary, setIssueSummary] = useState("");
  const [citations, setCitations] = useState<string[]>([]);

  const [draft, setDraft] = useState<DraftLetterResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Sync automatically whenever a new notice analysis completes
  useEffect(() => {
    if (!analysis) return;
    setLetterType(analysis.suggestedLetterType || LETTER_TYPES[0]);
    setCity(analysis.jurisdiction.city || "San Francisco");
    if (analysis.rentMath.applicable && analysis.rentMath.currentRent > 0) {
      setCurrentRent(`$${analysis.rentMath.currentRent}`);
    }
    const foundCitations = Array.from(
      new Set(analysis.findings.map((f) => f.citation).filter(Boolean))
    );
    setCitations(foundCitations);

    const summaryLines = [
      `${analysis.documentType}: ${analysis.verdictHeadline}`,
      ...analysis.findings
        .filter((f) => f.status !== "compliant")
        .map((f) => `- ${f.title} (${f.citation}): ${f.plainExplanation}`),
    ];
    setIssueSummary(summaryLines.join("\n"));
  }, [analysis]);

  const handleGenerate = async () => {
    if (!issueSummary.trim()) {
      setError("Describe the housing issue briefly or run an audit in the Analyzer tab first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/draft-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          letterType,
          city,
          tenantName,
          tenantAddress,
          landlordName,
          currentRent,
          issueSummary,
          citations,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to draft the formal letter.");
      }
      setDraft(data.draft as DraftLetterResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate formal response letter."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!draft) return;
    const text = `Subject: ${draft.subjectLine}\n\n${draft.letterBody}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to clipboard automatically. You can select and copy the letter directly.");
    }
  };

  const handleDownload = () => {
    if (!draft) return;
    const content = `Subject: ${draft.subjectLine}\n\n${draft.letterBody}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bayline-response-${city.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="drafter"
      aria-labelledby="drafter-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E2DC] no-print">
        <div>
          <p className="text-xs font-medium text-[#57534E]">
            02. Formal Response Drafter <span aria-hidden="true">·</span> Rent Board & Court-Ready Paper Trail
          </p>
          <h2
            id="drafter-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]"
          >
            Draft a legally grounded landlord response
          </h2>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5">
          <span className="text-xs font-medium text-[#57534E]">
            Plain-Language Summary Language
          </span>
          <div
            role="group"
            aria-label="Summary language"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-md border border-[#E2DED6]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === opt.code
                    ? "bg-white text-[#141413] shadow-xs"
                    : "text-[#57534E] hover:text-[#141413]"
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Inputs */}
        <div className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-md p-6 space-y-5 no-print">
          {analysis && (
            <div className="pb-4 border-b border-[#EEEBE5] text-xs text-[#0F4C5C] font-medium">
              Pre-filled from your {analysis.jurisdiction.city} notice audit ({analysis.documentType}).
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="letter-type"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Response Purpose
              </label>
              <select
                id="letter-type"
                value={letterType}
                onChange={(e) => setLetterType(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              >
                {LETTER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="drafter-city"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Bay Area City
              </label>
              <select
                id="drafter-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              >
                {BAY_AREA_CITIES_SELECT.filter((c) => c !== "Auto-detect from notice").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="current-rent"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Current Rent (Optional)
              </label>
              <input
                id="current-rent"
                type="text"
                value={currentRent}
                onChange={(e) => setCurrentRent(e.target.value)}
                placeholder="$2,600"
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="tenant-name"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Your Name (Optional)
              </label>
              <input
                id="tenant-name"
                type="text"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                placeholder="Leave blank for placeholder"
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>

            <div>
              <label
                htmlFor="landlord-name"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Landlord / Manager (Optional)
              </label>
              <input
                id="landlord-name"
                type="text"
                value={landlordName}
                onChange={(e) => setLandlordName(e.target.value)}
                placeholder="Pacific Crest Management"
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="tenant-address"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Rental Unit Address (Optional)
              </label>
              <input
                id="tenant-address"
                type="text"
                value={tenantAddress}
                onChange={(e) => setTenantAddress(e.target.value)}
                placeholder="2840 Folsom St, Apt 3B, San Francisco, CA 94110"
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="issue-summary"
              className="block text-xs font-semibold text-[#141413] mb-1.5"
            >
              Facts & Violations to Cite
            </label>
            <textarea
              id="issue-summary"
              rows={6}
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="Example: Received a 30-day notice raising rent by 11.5% on a pre-1979 San Francisco apartment. No banking calculation was provided and notice period is under 90 days."
              className="w-full p-3.5 text-sm leading-relaxed bg-white border border-[#D6D3CD] rounded-md text-[#141413] placeholder:text-[#8A847A] focus:outline-none focus:border-[#0F4C5C] resize-y"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-md border border-[#F5C2C2] bg-[#FDF2F2] text-sm text-[#991B1B] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full py-3 px-5 text-sm font-medium text-white bg-[#0F4C5C] rounded-md hover:bg-[#0B3B48] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Drafting formal letter...</span>
              </>
            ) : (
              <span>Generate Formal Letter</span>
            )}
          </button>
        </div>

        {/* Letter Sheet Output */}
        <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-md p-6 sm:p-8 min-h-[540px] print-letter">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-5 w-48 bg-[#EAE6DE] rounded" />
              <div className="h-7 w-2/3 bg-[#EAE6DE] rounded" />
              <div className="space-y-2.5 pt-6 border-t border-[#EEEBE5]">
                <div className="h-4 w-full bg-[#F1EFE9] rounded" />
                <div className="h-4 w-full bg-[#F1EFE9] rounded" />
                <div className="h-4 w-5/6 bg-[#F1EFE9] rounded" />
                <div className="h-4 w-full bg-[#F1EFE9] rounded" />
                <div className="h-4 w-3/4 bg-[#F1EFE9] rounded" />
              </div>
            </div>
          ) : !draft ? (
            <div className="h-full flex flex-col items-start justify-center py-12 max-w-lg">
              <FileText className="w-7 h-7 text-[#0F4C5C] mb-4" aria-hidden="true" />
              <h3 className="font-serif text-2xl font-medium text-[#141413]">
                Formal English record, explained in your language
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                Bayline drafts a calm, professional English response citing exact Bay Area municipal ordinances and California Civil Code sections—suitable for certified mail, Rent Board petitions, or Small Claims Court—alongside a plain-language summary in your chosen community language.
              </p>
              <div className="mt-6 pt-5 border-t border-[#EEEBE5] w-full text-xs text-[#57534E] space-y-1.5">
                <div>1. Formal English body formatted for Certified Mail or email</div>
                <div>2. Statutory citations verified for your Bay Area jurisdiction</div>
                <div>3. Bilingual summary and step-by-step documentation checklist</div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E5E2DC] no-print">
                <div className="text-xs text-[#57534E]">
                  Formal Letter Draft · <span className="font-mono">{city}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141413] bg-[#F3F1EC] hover:bg-[#E7E4DC] rounded transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141413] bg-[#F3F1EC] hover:bg-[#E7E4DC] rounded transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download .txt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0F4C5C] hover:bg-[#0B3B48] rounded transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Print / PDF</span>
                  </button>
                </div>
              </div>

              {/* Formal Letter Body */}
              <div>
                <div className="text-xs font-semibold text-[#57534E]">Subject</div>
                <div className="mt-1 font-serif text-lg font-medium text-[#141413]">
                  {draft.subjectLine}
                </div>
                <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#1C1917] font-sans">
                  {draft.letterBody}
                </div>
              </div>

              {/* Citations Used */}
              {draft.citationsUsed.length > 0 && (
                <div className="pt-5 border-t border-[#EEEBE5] text-xs text-[#57534E] no-print">
                  <span className="font-semibold text-[#141413]">Citations Referenced: </span>
                  <span className="font-mono">{draft.citationsUsed.join(" · ")}</span>
                </div>
              )}

              {/* Plain-language Summary & Sending Checklist */}
              <div className="pt-6 border-t border-[#E5E2DC] grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
                <div>
                  <h4 className="text-xs font-semibold text-[#141413] mb-2">
                    Plain-Language Summary
                  </h4>
                  <p className="text-sm leading-relaxed text-[#44403C]">
                    {draft.nativeLanguageSummary}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#141413] mb-2">
                    Delivery & Paper-Trail Checklist
                  </h4>
                  <ol className="space-y-1.5 text-xs text-[#44403C] leading-relaxed list-decimal list-inside">
                    {draft.deliveryChecklist.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
