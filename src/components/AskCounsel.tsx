import { AlertCircle, ArrowRight, ExternalLink, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { BAY_AREA_CITIES_SELECT } from "../data/ordinances";
import {
  LANGUAGE_OPTIONS,
  type CounselAnswerResult,
  type LanguageCode,
} from "../types/bayline";

interface AskCounselProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  prefilledQuery: { city: string; question: string; nonce: number } | null;
}

const STARTER_QUESTIONS = [
  {
    city: "San Francisco",
    question: "What is the current San Francisco Rent Board annual allowable rent increase percentage?",
  },
  {
    city: "Oakland",
    question: "In Oakland, can my landlord raise rent if they did not attach the mandatory RAP Notice?",
  },
  {
    city: "San José",
    question: "How does California AB 12 limit security deposits and what are my rights after 21 days in San José?",
  },
  {
    city: "Berkeley",
    question: "What relocation payments are required for an owner move-in eviction in Berkeley?",
  },
];

export function AskCounsel({
  language,
  onLanguageChange,
  prefilledQuery,
}: AskCounselProps) {
  const [city, setCity] = useState("San Francisco");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<CounselAnswerResult | null>(null);
  const [askedQuestion, setAskedQuestion] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitQuestion = async (targetCity: string, targetQuestion: string) => {
    const trimmed = targetQuestion.trim();
    if (!trimmed) {
      setError("Enter a question about Bay Area tenant rights, rent caps, or local housing resources.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAskedQuestion(trimmed);

    try {
      const response = await fetch("/api/ask-counsel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: targetCity,
          question: trimmed,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to complete live ordinance search.");
      }
      setResult({
        answer: data.answer,
        sources: data.sources ?? [],
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to contact grounded AI advisor."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!prefilledQuery) return;
    setCity(prefilledQuery.city);
    setQuestion(prefilledQuery.question);
    submitQuestion(prefilledQuery.city, prefilledQuery.question);
  }, [prefilledQuery?.nonce]);

  return (
    <section
      id="counsel"
      aria-labelledby="counsel-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs font-medium text-[#57534E]">
            04. Live Grounded Ordinance Q&A <span aria-hidden="true">·</span> Web-Verified Citations
          </p>
          <h2
            id="counsel-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]"
          >
            Verify current Bay Area rent caps and local clinics
          </h2>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5">
          <span className="text-xs font-medium text-[#57534E]">Answer Language</span>
          <div
            role="group"
            aria-label="Answer language"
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
        {/* Left: Query Desk */}
        <div className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-md p-6 space-y-5">
          <div>
            <label
              htmlFor="counsel-city"
              className="block text-xs font-semibold text-[#141413] mb-1.5"
            >
              Jurisdiction Focus
            </label>
            <select
              id="counsel-city"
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
              htmlFor="counsel-question"
              className="block text-xs font-semibold text-[#141413] mb-1.5"
            >
              Ask a Bay Area Housing Law Question
            </label>
            <textarea
              id="counsel-question"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Example: What is the current allowable CPI rent increase in Oakland, and where can I file a tenant petition?"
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
            onClick={() => submitQuestion(city, question)}
            disabled={isLoading}
            className="w-full py-3 px-5 text-sm font-medium text-white bg-[#0F4C5C] rounded-md hover:bg-[#0B3B48] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Searching current municipal rules...</span>
              </>
            ) : (
              <>
                <span>Search & Answer</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>

          <div className="pt-4 border-t border-[#EEEBE5]">
            <div className="text-xs font-semibold text-[#141413] mb-2.5">
              Common Bay Area Questions
            </div>
            <div className="space-y-2">
              {STARTER_QUESTIONS.map((item) => (
                <button
                  key={item.question}
                  type="button"
                  onClick={() => {
                    setCity(item.city);
                    setQuestion(item.question);
                    submitQuestion(item.city, item.question);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded border border-[#E5E2DC] bg-[#FAF9F6] hover:border-[#0F4C5C] text-xs text-[#292524] leading-relaxed transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-[#0F4C5C]">{item.city}: </span>
                  {item.question}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Grounded Answer + Web Sources */}
        <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-md p-6 sm:p-8 min-h-[460px]">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-4 w-40 bg-[#EAE6DE] rounded" />
              <div className="h-7 w-4/5 bg-[#EAE6DE] rounded" />
              <div className="space-y-2.5 pt-4">
                <div className="h-4 w-full bg-[#F1EFE9] rounded" />
                <div className="h-4 w-full bg-[#F1EFE9] rounded" />
                <div className="h-4 w-5/6 bg-[#F1EFE9] rounded" />
                <div className="h-4 w-3/4 bg-[#F1EFE9] rounded" />
              </div>
            </div>
          ) : !result ? (
            <div className="h-full flex flex-col justify-center py-10 max-w-lg">
              <Search className="w-6 h-6 text-[#0F4C5C] mb-4" aria-hidden="true" />
              <h3 className="font-serif text-2xl font-medium text-[#141413]">
                Live web-grounded answers with official sources
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                Annual CPI rent increase caps, municipal relocation payment schedules, and free legal clinic hours update every year across Bay Area cities. Ask any housing question to check live city sources with direct links.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#E5E2DC]">
                <div className="text-xs text-[#57534E]">
                  Grounded Brief · <span className="font-medium text-[#141413]">{city}</span>
                </div>
                <h3 className="mt-1.5 font-serif text-xl font-medium text-[#141413]">
                  {askedQuestion}
                </h3>
              </div>

              <div className="whitespace-pre-wrap text-sm leading-7 text-[#1C1917] max-w-prose">
                {result.answer}
              </div>

              {result.sources.length > 0 && (
                <div className="pt-6 border-t border-[#E5E2DC]">
                  <h4 className="text-xs font-semibold text-[#141413] mb-3">
                    Verified Web Sources
                  </h4>
                  <ul className="divide-y divide-[#EEEBE5]">
                    {result.sources.map((src) => (
                      <li key={src.uri} className="py-2.5 first:pt-0 last:pb-0">
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-2 text-xs text-[#0F4C5C] hover:underline underline-offset-4"
                        >
                          <ExternalLink className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                          <span className="font-medium">{src.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
