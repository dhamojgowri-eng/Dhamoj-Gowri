import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  HelpCircle,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  BAY_AREA_CITIES_SELECT,
  BUILDING_TYPES_SELECT,
} from "../data/ordinances";
import { SAMPLE_NOTICES } from "../data/sampleNotices";
import {
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type NoticeAnalysisResult,
  type VerdictType,
} from "../types/bayline";

interface NoticeAnalyzerProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  analysis: NoticeAnalysisResult | null;
  onAnalysisComplete: (result: NoticeAnalysisResult, rawNoticeText: string) => void;
  onProceedToLetter: () => void;
}

interface UploadedFile {
  name: string;
  mimeType: string;
  base64: string;
  previewUrl: string | null;
  sizeLabel: string;
}

const DESK_IMAGE_SRC = "/src/assets/images/civic_document_review_1796048336017.jpg";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getVerdictStyles(verdict: VerdictType): {
  surface: string;
  text: string;
  icon: typeof AlertCircle;
} {
  switch (verdict) {
    case "unlawful":
      return {
        surface: "bg-[#FDF2F2] border-[#F5C2C2]",
        text: "text-[#991B1B]",
        icon: AlertCircle,
      };
    case "potentially_unlawful":
      return {
        surface: "bg-[#FEF7EC] border-[#F5D6A7]",
        text: "text-[#9A3412]",
        icon: AlertTriangle,
      };
    case "lawful":
      return {
        surface: "bg-[#F0F7F4] border-[#B7DFCE]",
        text: "text-[#166534]",
        icon: CheckCircle2,
      };
    default:
      return {
        surface: "bg-[#F3F4F6] border-[#D6D3CD]",
        text: "text-[#374151]",
        icon: HelpCircle,
      };
  }
}

export function NoticeAnalyzer({
  language,
  onLanguageChange,
  analysis,
  onAnalysisComplete,
  onProceedToLetter,
}: NoticeAnalyzerProps) {
  const [noticeText, setNoticeText] = useState("");
  const [city, setCity] = useState(BAY_AREA_CITIES_SELECT[0]);
  const [buildingType, setBuildingType] = useState(BUILDING_TYPES_SELECT[0]);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [emptyImageError, setEmptyImageError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setError(null);

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!allowed.includes(file.type)) {
      setError("Please upload a JPG, PNG, WebP photo, or PDF document.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setError("File exceeds the 8 MB upload limit. Please compress or crop the photo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      setUploadedFile({
        name: file.name,
        mimeType: file.type,
        base64,
        previewUrl: file.type.startsWith("image/") ? result : null,
        sizeLabel: sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      });
    };
    reader.onerror = () => {
      setError("Could not read that file. Please try selecting it again.");
    };
    reader.readAsDataURL(file);
  };

  const loadSample = (sampleId: string) => {
    const sample = SAMPLE_NOTICES.find((item) => item.id === sampleId);
    if (!sample) return;
    setActiveSampleId(sample.id);
    setCity(sample.city);
    setBuildingType(sample.buildingType);
    setNoticeText(sample.noticeText);
    setUploadedFile(null);
    setError(null);
  };

  const handleReset = () => {
    setNoticeText("");
    setCity(BAY_AREA_CITIES_SELECT[0]);
    setBuildingType(BUILDING_TYPES_SELECT[0]);
    setUploadedFile(null);
    setActiveSampleId(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const runAudit = async () => {
    if (!noticeText.trim() && !uploadedFile) {
      setError("Paste the text of a notice, upload a photo/PDF, or choose a Bay Area sample below.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCheckedSteps({});

    try {
      const response = await fetch("/api/analyze-notice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noticeText,
          fileData: uploadedFile
            ? {
                mimeType: uploadedFile.mimeType,
                base64: uploadedFile.base64,
                fileName: uploadedFile.name,
              }
            : null,
          city,
          buildingType,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to complete the legal audit.");
      }

      onAnalysisComplete(data.analysis as NoticeAnalysisResult, noticeText);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while analyzing this document."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStep = (stepNumber: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  const verdictStyle = analysis ? getVerdictStyles(analysis.verdict) : null;
  const VerdictIcon = verdictStyle?.icon;

  return (
    <section
      id="analyzer"
      aria-labelledby="analyzer-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs font-medium text-[#57534E]">
            01. Legal Notice Auditor <span aria-hidden="true">·</span> Multimodal Document Analysis
          </p>
          <h2
            id="analyzer-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]"
          >
            Audit a rent hike, eviction notice, or deposit letter
          </h2>
        </div>

        {/* Language Segmented Control */}
        <div className="flex flex-col sm:items-end gap-1.5">
          <span className="text-xs font-medium text-[#57534E]">Report Language</span>
          <div
            role="group"
            aria-label="Report language"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-md border border-[#E2DED6]"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-white text-[#141413] shadow-xs"
                      : "text-[#57534E] hover:text-[#141413]"
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Asymmetric Two-Column Workspace */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Submission Desk */}
        <div className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-md p-6 space-y-6">
          {/* Quick Bay Area Samples */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-[#141413]">
                Try a Real Bay Area Scenario
              </span>
              {(noticeText || uploadedFile) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#141413] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SAMPLE_NOTICES.map((sample) => {
                const isSelected = activeSampleId === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => loadSample(sample.id)}
                    className={`text-left px-3 py-2.5 rounded border text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#0F4C5C] bg-[#F2F7F8] text-[#141413]"
                        : "border-[#E5E2DC] bg-[#FAF9F6] text-[#44403C] hover:border-[#B8B2A7]"
                    }`}
                  >
                    <div className="font-semibold text-[#141413] truncate">
                      {sample.title}
                    </div>
                    <div className="text-[11px] text-[#57534E] mt-0.5 truncate">
                      {sample.city} · {sample.category}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Jurisdiction & Building Context */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EEEBE5]">
            <div>
              <label
                htmlFor="city-select"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Bay Area City
              </label>
              <select
                id="city-select"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              >
                {BAY_AREA_CITIES_SELECT.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="building-select"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Building Era & Type
              </label>
              <select
                id="building-select"
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#D6D3CD] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C5C]"
              >
                {BUILDING_TYPES_SELECT.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* File Upload Zone (Photo or PDF) */}
          <div className="pt-4 border-t border-[#EEEBE5]">
            <label className="block text-xs font-semibold text-[#141413] mb-1.5">
              Upload Notice Photo or PDF (Optional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              className="sr-only"
              id="notice-file-upload"
            />

            {!uploadedFile ? (
              <label
                htmlFor="notice-file-upload"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileChange(e.dataTransfer.files?.[0] ?? null);
                }}
                className="flex flex-col items-center justify-center gap-1.5 px-4 py-5 border border-dashed border-[#C7C2B8] rounded-md bg-[#FAF9F6] hover:bg-[#F3F1EC] hover:border-[#0F4C5C] transition-colors cursor-pointer text-center"
              >
                <FileUp className="w-5 h-5 text-[#0F4C5C]" aria-hidden="true" />
                <span className="text-sm font-medium text-[#141413]">
                  Choose a photo or PDF of your landlord notice
                </span>
                <span className="text-xs text-[#57534E]">
                  JPG, PNG, WebP, or PDF up to 8 MB · Processed privately for this audit
                </span>
              </label>
            ) : (
              <div className="flex items-center justify-between gap-3 p-3 rounded-md border border-[#D6D3CD] bg-[#FAF9F6]">
                <div className="flex items-center gap-3 min-w-0">
                  {uploadedFile.previewUrl ? (
                    <img
                      src={uploadedFile.previewUrl}
                      alt="Uploaded housing notice preview"
                      className="w-12 h-12 rounded object-cover border border-[#E5E2DC] shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded bg-[#EBE8E1] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-[#0F4C5C]" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#141413] truncate">
                      {uploadedFile.name}
                    </div>
                    <div className="text-xs text-[#57534E] font-mono tabular-nums">
                      {uploadedFile.sizeLabel} · Ready for AI inspection
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  aria-label="Remove uploaded file"
                  className="p-2 text-[#57534E] hover:text-[#991B1B] rounded transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Textarea */}
          <div>
            <label
              htmlFor="notice-text"
              className="block text-xs font-semibold text-[#141413] mb-1.5"
            >
              Or Paste Notice / Lease Text
            </label>
            <textarea
              id="notice-text"
              rows={8}
              value={noticeText}
              onChange={(e) => {
                setNoticeText(e.target.value);
                setActiveSampleId(null);
              }}
              placeholder="Paste the rent increase letter, 3-day notice, lease clause, or security deposit breakdown here..."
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
            onClick={runAudit}
            disabled={isLoading}
            className="w-full py-3 px-5 text-sm font-medium text-white bg-[#0F4C5C] rounded-md hover:bg-[#0B3B48] disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Auditing against Bay Area housing law...</span>
              </>
            ) : (
              <>
                <span>Run Legal Notice Audit</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {/* Right Column: Audit Report Surface */}
        <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-md p-6 sm:p-8 min-h-[560px]">
          {isLoading ? (
            <div className="space-y-6 animate-pulse" aria-live="polite">
              <div className="h-5 w-44 bg-[#EAE6DE] rounded" />
              <div className="h-9 w-3/4 bg-[#EAE6DE] rounded" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-[#F1EFE9] rounded" />
                <div className="h-4 w-5/6 bg-[#F1EFE9] rounded" />
              </div>
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#EEEBE5]">
                <div className="h-16 bg-[#F3F1EC] rounded" />
                <div className="h-16 bg-[#F3F1EC] rounded" />
                <div className="h-16 bg-[#F3F1EC] rounded" />
              </div>
              <div className="space-y-4 pt-6 border-t border-[#EEEBE5]">
                <div className="h-20 bg-[#F3F1EC] rounded" />
                <div className="h-20 bg-[#F3F1EC] rounded" />
              </div>
            </div>
          ) : !analysis ? (
            /* Empty State */
            <div className="h-full flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs font-medium text-[#57534E]">
                  Audit Preview <span aria-hidden="true">·</span> Ready for Document
                </p>
                <h3 className="mt-2 font-serif text-2xl font-medium text-[#141413]">
                  What Bayline checks in every housing notice
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  Select one of the four real Bay Area sample notices on the left or upload your own document to generate a full statutory audit in your preferred language.
                </p>
              </div>

              <div className="rounded-md overflow-hidden border border-[#E5E2DC] bg-[#EAE6DE] aspect-[16/9]">
                {!emptyImageError ? (
                  <img
                    src={DESK_IMAGE_SRC}
                    alt="Printed housing notice documents arranged neatly beside reading glasses on a sunlit desk"
                    referrerPolicy="no-referrer"
                    onError={() => setEmptyImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F3F1EC]">
                    <FileText className="w-8 h-8 text-[#0F4C5C] mb-2" aria-hidden="true" />
                    <span className="font-serif text-base text-[#141413]">
                      Bay Area Tenant Document Audit
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#EEEBE5]">
                <div>
                  <div className="font-mono text-xs text-[#0F4C5C] font-medium">01</div>
                  <div className="mt-1 text-sm font-semibold text-[#141413]">
                    Rent Cap & Notice Math
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                    Cross-checks demanded rent against local CPI caps, AB 1482 ceilings, and CA Civil Code §827 30/90-day notice rules.
                  </p>
                </div>
                <div>
                  <div className="font-mono text-xs text-[#0F4C5C] font-medium">02</div>
                  <div className="mt-1 text-sm font-semibold text-[#141413]">
                    Missing Statutory Disclosures
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                    Detects missing Oakland RAP notices, improper 3-day late fees, invalid AB 1482 exemptions, and 21-day deposit violations.
                  </p>
                </div>
                <div>
                  <div className="font-mono text-xs text-[#0F4C5C] font-medium">03</div>
                  <div className="mt-1 text-sm font-semibold text-[#141413]">
                    Formal Response & Local Aid
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                    Generates a documented English response letter with municipal citations plus a plain-language summary in your language.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Populated Audit Report */
            <div className="space-y-8">
              {/* Verdict Summary Header */}
              <div
                className={`p-5 rounded-md border ${verdictStyle?.surface ?? "bg-[#F3F4F6] border-[#D6D3CD]"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className={`inline-flex items-center gap-2 text-sm font-semibold ${verdictStyle?.text}`}>
                    {VerdictIcon && <VerdictIcon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    <span>{analysis.verdictLabel}</span>
                  </div>
                  <span className="text-xs text-[#57534E]">
                    {analysis.documentType}
                  </span>
                </div>

                <h3 className="mt-2.5 font-serif text-2xl font-medium text-[#141413] leading-snug">
                  {analysis.verdictHeadline}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#292524]">
                  {analysis.verdictSummary}
                </p>

                <div className="mt-4 pt-3 border-t border-black/10 text-xs text-[#44403C] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-[#141413]">{analysis.jurisdiction.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>{analysis.jurisdiction.county}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{analysis.jurisdiction.ordinanceName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{analysis.jurisdiction.governingAgency}</span>
                </div>
              </div>

              {/* Coverage Clarification */}
              <p className="text-xs leading-relaxed text-[#57534E]">
                <strong className="font-semibold text-[#141413]">Coverage Verification: </strong>
                {analysis.jurisdiction.coverageNote}
              </p>

              {/* Rent Math Ledger (if rent increase applies) */}
              {analysis.rentMath.applicable && (
                <div className="pt-6 border-t border-[#E5E2DC]">
                  <h4 className="text-sm font-semibold text-[#141413] mb-4">
                    Rent Increase Mathematical Audit
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-[#EEEBE5]">
                    <div>
                      <div className="text-xs text-[#57534E]">Current Rent</div>
                      <div className="mt-1 font-mono text-lg font-medium text-[#141413] tabular-nums">
                        {formatCurrency(analysis.rentMath.currentRent)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#57534E]">Demanded Rent</div>
                      <div className="mt-1 font-mono text-lg font-medium text-[#991B1B] tabular-nums">
                        {formatCurrency(analysis.rentMath.demandedRent)}
                      </div>
                      <div className="text-xs font-mono text-[#991B1B] tabular-nums">
                        +{analysis.rentMath.demandedPercent.toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#57534E]">Est. Legal Ceiling</div>
                      <div className="mt-1 font-mono text-lg font-medium text-[#166534] tabular-nums">
                        {formatCurrency(analysis.rentMath.estimatedLegalMaxRent)}
                      </div>
                      <div className="text-xs font-mono text-[#166534] tabular-nums">
                        ~{analysis.rentMath.estimatedLegalCapPercent.toFixed(1)}% cap
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#57534E]">Potential Overcharge</div>
                      <div className="mt-1 font-mono text-lg font-semibold text-[#141413] tabular-nums">
                        {formatCurrency(Math.max(0, analysis.rentMath.annualOvercharge))}
                        <span className="text-xs font-normal text-[#57534E]">/yr</span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
                    {analysis.rentMath.notes}
                  </p>
                </div>
              )}

              {/* Clause-by-Clause Statutory Findings */}
              <div className="pt-6 border-t border-[#E5E2DC]">
                <h4 className="text-sm font-semibold text-[#141413] mb-3">
                  Statutory & Clause-by-Clause Findings
                </h4>
                <div className="divide-y divide-[#EEEBE5]">
                  {analysis.findings.map((finding, idx) => {
                    const statusColor =
                      finding.status === "violation"
                        ? "text-[#991B1B]"
                        : finding.status === "warning"
                        ? "text-[#9A3412]"
                        : "text-[#166534]";
                    const Icon =
                      finding.status === "violation"
                        ? AlertCircle
                        : finding.status === "warning"
                        ? AlertTriangle
                        : CheckCircle2;

                    return (
                      <div key={`${finding.title}-${idx}`} className="py-4 first:pt-1 last:pb-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 shrink-0 ${statusColor}`} aria-hidden="true" />
                            <span className="text-sm font-semibold text-[#141413]">
                              {finding.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className={`font-semibold ${statusColor}`}>
                              {finding.statusLabel}
                            </span>
                            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
                            <span className="font-mono text-[#57534E]">{finding.citation}</span>
                          </div>
                        </div>

                        {finding.quotedExcerpt && (
                          <p className="mt-2 text-xs italic text-[#57534E] font-serif">
                            “{finding.quotedExcerpt}”
                          </p>
                        )}

                        <p className="mt-2 text-sm leading-relaxed text-[#292524]">
                          {finding.plainExplanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Time-Sensitive Deadlines */}
              {analysis.deadlines.length > 0 && (
                <div className="pt-6 border-t border-[#E5E2DC]">
                  <h4 className="text-sm font-semibold text-[#141413] mb-3">
                    Key Statutory Deadlines
                  </h4>
                  <dl className="divide-y divide-[#EEEBE5]">
                    {analysis.deadlines.map((d, idx) => (
                      <div
                        key={`${d.label}-${idx}`}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6"
                      >
                        <dt className="text-sm font-medium text-[#141413] shrink-0">
                          {d.label}
                          <span className="ml-2 font-mono text-xs text-[#0F4C5C]">
                            {d.timeframe}
                          </span>
                        </dt>
                        <dd className="text-xs text-[#57534E] leading-relaxed sm:text-right">
                          {d.detail}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {/* Prioritized Interactive Action Checklist */}
              <div className="pt-6 border-t border-[#E5E2DC]">
                <h4 className="text-sm font-semibold text-[#141413] mb-3">
                  Recommended Next Steps
                </h4>
                <ol className="space-y-3">
                  {analysis.actionPlan.map((step) => {
                    const checked = Boolean(checkedSteps[step.stepNumber]);
                    return (
                      <li key={step.stepNumber} className="flex items-start gap-3">
                        <input
                          id={`step-${step.stepNumber}`}
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStep(step.stepNumber)}
                          className="mt-1 h-4 w-4 rounded border-[#C7C2B8] text-[#0F4C5C] focus:ring-[#0F4C5C] cursor-pointer"
                        />
                        <label
                          htmlFor={`step-${step.stepNumber}`}
                          className={`text-sm cursor-pointer ${
                            checked ? "line-through text-[#8A847A]" : "text-[#141413]"
                          }`}
                        >
                          <span className="font-semibold">
                            {step.stepNumber}. {step.title}:
                          </span>{" "}
                          <span className={checked ? "text-[#8A847A]" : "text-[#44403C]"}>
                            {step.detail}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Local Agencies Matched to City */}
              {analysis.localResources.length > 0 && (
                <div className="pt-6 border-t border-[#E5E2DC]">
                  <h4 className="text-sm font-semibold text-[#141413] mb-3">
                    Local Bay Area Agencies & Free Legal Aid
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {analysis.localResources.map((res, idx) => (
                      <div
                        key={`${res.name}-${idx}`}
                        className="py-2.5 border-b border-[#EEEBE5] space-y-1"
                      >
                        <div className="text-sm font-semibold text-[#141413]">{res.name}</div>
                        <div className="text-xs text-[#57534E]">
                          {res.role} · <span className="font-mono tabular-nums">{res.phone}</span>
                        </div>
                        <p className="text-xs text-[#44403C] leading-relaxed">{res.services}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Handoff Action to Letter Drafter */}
              <div className="pt-6 border-t border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#141413]">
                    Ready to respond in writing?
                  </div>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    Generate a formal response letter pre-filled with these citations ({analysis.suggestedLetterType}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onProceedToLetter}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F4C5C] rounded-md hover:bg-[#0B3B48] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Draft Formal Response Letter</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
