export type LanguageCode = "en" | "es" | "zh" | "vi" | "tl";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
  { code: "zh", label: "Chinese", nativeLabel: "中文" },
  { code: "vi", label: "Vietnamese", nativeLabel: "Tiếng Việt" },
  { code: "tl", label: "Tagalog", nativeLabel: "Tagalog" },
];

export type ActiveSection = "analyzer" | "drafter" | "rules" | "counsel";

export type VerdictType =
  | "unlawful"
  | "potentially_unlawful"
  | "needs_verification"
  | "lawful";

export interface NoticeFinding {
  title: string;
  status: "violation" | "warning" | "compliant";
  statusLabel: string;
  citation: string;
  quotedExcerpt: string;
  plainExplanation: string;
}

export interface NoticeDeadline {
  label: string;
  timeframe: string;
  urgency: "high" | "medium" | "standard";
  detail: string;
}

export interface ActionStep {
  stepNumber: number;
  title: string;
  detail: string;
}

export interface LocalResource {
  name: string;
  role: string;
  phone: string;
  website: string;
  services: string;
}

export interface RentMathBreakdown {
  applicable: boolean;
  currentRent: number;
  demandedRent: number;
  demandedPercent: number;
  estimatedLegalCapPercent: number;
  estimatedLegalMaxRent: number;
  annualOvercharge: number;
  notes: string;
}

export interface NoticeAnalysisResult {
  verdict: VerdictType;
  verdictLabel: string;
  verdictHeadline: string;
  verdictSummary: string;
  documentType: string;
  jurisdiction: {
    city: string;
    county: string;
    ordinanceName: string;
    governingAgency: string;
    coverageNote: string;
  };
  rentMath: RentMathBreakdown;
  findings: NoticeFinding[];
  deadlines: NoticeDeadline[];
  actionPlan: ActionStep[];
  suggestedLetterType:
    | "Contest Unlawful Rent Increase"
    | "Security Deposit Return Demand"
    | "Just Cause & Eviction Defense Inquiry"
    | "Habitability & Repair Request"
    | "Notice Period & Disclosure Clarification";
  localResources: LocalResource[];
}

export interface DraftLetterResult {
  subjectLine: string;
  letterBody: string;
  citationsUsed: string[];
  nativeLanguageSummary: string;
  deliveryChecklist: string[];
}

export interface GroundedSource {
  title: string;
  uri: string;
}

export interface CounselAnswerResult {
  answer: string;
  sources: GroundedSource[];
}

export interface BayAreaOrdinance {
  id: string;
  city: string;
  county: string;
  ordinanceName: string;
  codeCitation: string;
  protectionTier: "Local Rent Control + Just Cause" | "Local Just Cause + AB 1482" | "California Statewide Baseline";
  rentCapFormula: string;
  typicalCapPercent: number;
  coveredBuildCutoff: string;
  justCauseSummary: string;
  relocationSummary: string;
  agencyName: string;
  agencyPhone: string;
  agencyUrl: string;
  legalAidName: string;
  legalAidPhone: string;
  keyRequirement: string;
}

export interface SampleNotice {
  id: string;
  title: string;
  city: string;
  buildingType: string;
  category: string;
  noticeText: string;
}
