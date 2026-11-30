import { useRef, useState } from "react";
import { AskCounsel } from "./components/AskCounsel";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { LetterDrafter } from "./components/LetterDrafter";
import { NoticeAnalyzer } from "./components/NoticeAnalyzer";
import { OrdinanceExplorer } from "./components/OrdinanceExplorer";
import type {
  ActiveSection,
  LanguageCode,
  NoticeAnalysisResult,
} from "./types/bayline";

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("analyzer");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [analysis, setAnalysis] = useState<NoticeAnalysisResult | null>(null);
  const [prefilledCounsel, setPrefilledCounsel] = useState<{
    city: string;
    question: string;
    nonce: number;
  } | null>(null);

  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const navigateToSection = (section: ActiveSection) => {
    setActiveSection(section);
    requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleAnalysisComplete = (result: NoticeAnalysisResult) => {
    setAnalysis(result);
  };

  const handleVerifyWithAI = (city: string, question: string) => {
    setPrefilledCounsel({ city, question, nonce: Date.now() });
    navigateToSection("counsel");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#141413]">
      <Header activeSection={activeSection} onNavigate={navigateToSection} />

      <main className="flex-1">
        <HeroSection onNavigate={navigateToSection} />

        {/* Workspace Navigation Bar */}
        <div
          ref={workspaceRef}
          className="border-b border-[#E5E2DC] bg-white scroll-mt-16 no-print"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Bayline tools"
              className="inline-flex items-center gap-1 p-1 bg-[#F3F1EC] rounded-md border border-[#E5E2DC] overflow-x-auto max-w-full"
            >
              {(
                [
                  { id: "analyzer", label: "01. Notice Auditor" },
                  { id: "drafter", label: "02. Letter Drafter" },
                  { id: "rules", label: "03. City Rules & Calculator" },
                  { id: "counsel", label: "04. Grounded Q&A" },
                ] as Array<{ id: ActiveSection; label: string }>
              ).map((tab) => {
                const selected = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setActiveSection(tab.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? "bg-white text-[#141413] shadow-xs"
                        : "text-[#57534E] hover:text-[#141413]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[#57534E] hidden lg:block">
              {analysis
                ? `Active Audit: ${analysis.jurisdiction.city} · ${analysis.documentType}`
                : "Select a tool to audit notices, draft responses, or compare municipal ordinances"}
            </div>
          </div>
        </div>

        {/* Active Workspace View */}
        <div className="min-h-[640px]">
          {activeSection === "analyzer" && (
            <NoticeAnalyzer
              language={language}
              onLanguageChange={setLanguage}
              analysis={analysis}
              onAnalysisComplete={handleAnalysisComplete}
              onProceedToLetter={() => navigateToSection("drafter")}
            />
          )}

          {activeSection === "drafter" && (
            <LetterDrafter
              language={language}
              onLanguageChange={setLanguage}
              analysis={analysis}
            />
          )}

          {activeSection === "rules" && (
            <OrdinanceExplorer onVerifyWithAI={handleVerifyWithAI} />
          )}

          {activeSection === "counsel" && (
            <AskCounsel
              language={language}
              onLanguageChange={setLanguage}
              prefilledQuery={prefilledCounsel}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
