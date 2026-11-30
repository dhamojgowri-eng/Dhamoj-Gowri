import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { ThinkingLevel, Type } from "@google/genai";
import {
  BAY_AREA_LAW_REFERENCE,
  BAYLINE_MODEL,
  formatGeminiError,
  getGeminiClient,
  withRetry,
} from "./server/bayAreaLaw.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "12mb" }));

interface AnalyzeNoticeBody {
  noticeText?: string;
  fileData?: {
    mimeType: string;
    base64: string;
    fileName?: string;
  } | null;
  city?: string;
  buildingType?: string;
  language?: string;
}

interface DraftLetterBody {
  letterType: string;
  city: string;
  tenantName?: string;
  tenantAddress?: string;
  landlordName?: string;
  currentRent?: string;
  issueSummary: string;
  citations?: string[];
  language?: string;
}

interface AskCounselBody {
  question: string;
  city?: string;
  language?: string;
}

const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: "English",
  es: "Spanish (Español — clear, respectful community Spanish)",
  zh: "Chinese (繁體/简体中文 — clear, accessible Chinese)",
  vi: "Vietnamese (Tiếng Việt — clear, respectful community Vietnamese)",
  tl: "Tagalog (clear, natural Filipino/Tagalog)",
};

const ALLOWED_UPLOAD_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "bayline" });
});

app.post("/api/analyze-notice", async (req, res) => {
  try {
    const body = req.body as AnalyzeNoticeBody;
    const noticeText = (body.noticeText ?? "").trim();
    const fileData = body.fileData ?? null;
    const city = (body.city ?? "Auto-detect from notice").trim();
    const buildingType = (body.buildingType ?? "Unknown / Please assess").trim();
    const langCode = body.language && SUPPORTED_LANGUAGES[body.language] ? body.language : "en";
    const targetLanguage = SUPPORTED_LANGUAGES[langCode];

    if (!noticeText && !fileData?.base64) {
      res.status(400).json({
        error: "Please paste notice text or upload a photo or PDF of your housing document.",
      });
      return;
    }

    if (fileData?.base64 && !ALLOWED_UPLOAD_MIMES.has(fileData.mimeType)) {
      res.status(400).json({
        error: "Unsupported file type. Please upload a JPG, PNG, WebP image, or PDF document.",
      });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are Bayline, a specialized legal-information AI model trained on San Francisco Bay Area (9-county) residential tenant protection ordinances and California housing statutes.
Your purpose is to help Bay Area renters understand housing notices, rent increases, eviction notices, lease clauses, and security deposit statements in clear, calm, accurate plain language.

Use this Bay Area municipal & California statutory reference carefully:
${BAY_AREA_LAW_REFERENCE}

CRITICAL INSTRUCTIONS:
1. Write ALL user-facing explanatory text (verdictHeadline, verdictSummary, plainExplanation, deadlines, actionPlan, rentMath.notes, localResources.services) in: ${targetLanguage}.
2. Keep statutory citations (e.g., "SF Admin. Code Ch. 37", "CA Civil Code §827", "OMC 8.22.300") accurate in standard legal form so the tenant can reference them directly.
3. If an uploaded image or PDF is provided, read EVERY line carefully (dates, dollar amounts, addresses, missing mandatory disclosures such as Oakland RAP notices or AB 1482 exemption wording).
4. Compute rent increase math precisely if dollar figures appear: demandedPercent = ((demandedRent - currentRent) / currentRent) * 100. Compare against the applicable local ordinance cap or CA AB 1482 cap. If the notice is not a rent increase (e.g., a security deposit letter or 3-day notice), set rentMath.applicable to false and set numeric fields to 0.
5. Never invent fake laws or fake hotlines. If building age or unit count is uncertain, explicitly note what the tenant needs to verify (e.g. Certificate of Occupancy date) and set verdict to "needs_verification" or "potentially_unlawful" as appropriate.
6. Always remind the tenant clearly in verdictSummary when a deadline is urgent (such as a 3-day notice). Keep tone calm, dignified, empowering, and factual.`;

    const promptParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (fileData?.base64) {
      promptParts.push({
        inlineData: {
          mimeType: fileData.mimeType,
          data: fileData.base64,
        },
      });
    }

    promptParts.push({
      text: `Analyze the following Bay Area housing document/notice.

Tenant-provided context:
- Selected Bay Area City / Jurisdiction: ${city}
- Building Era / Unit Type: ${buildingType}
- Requested Output Language: ${targetLanguage}

Document Text (if pasted):
${noticeText || "(See attached document image/PDF above)"}

Return a thorough, accurate JSON audit matching the required schema.`,
    });

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: BAYLINE_MODEL,
        contents: { parts: promptParts },
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: {
                type: Type.STRING,
                enum: ["unlawful", "potentially_unlawful", "needs_verification", "lawful"],
                description: "Overall legal assessment of the notice.",
              },
              verdictLabel: {
                type: Type.STRING,
                description: "Short plain-language status label in the target language (2-4 words).",
              },
              verdictHeadline: {
                type: Type.STRING,
                description: "One-sentence headline summarizing the core legal finding in the target language.",
              },
              verdictSummary: {
                type: Type.STRING,
                description: "2-3 sentences of calm, actionable explanation in the target language.",
              },
              documentType: {
                type: Type.STRING,
                description: "Identified type of notice (e.g., Rent Increase Notice, 3-Day Notice to Pay or Quit, Security Deposit Statement, Lease Non-Renewal).",
              },
              jurisdiction: {
                type: Type.OBJECT,
                properties: {
                  city: { type: Type.STRING },
                  county: { type: Type.STRING },
                  ordinanceName: { type: Type.STRING },
                  governingAgency: { type: Type.STRING },
                  coverageNote: { type: Type.STRING },
                },
                required: ["city", "county", "ordinanceName", "governingAgency", "coverageNote"],
              },
              rentMath: {
                type: Type.OBJECT,
                properties: {
                  applicable: { type: Type.BOOLEAN },
                  currentRent: { type: Type.NUMBER },
                  demandedRent: { type: Type.NUMBER },
                  demandedPercent: { type: Type.NUMBER },
                  estimatedLegalCapPercent: { type: Type.NUMBER },
                  estimatedLegalMaxRent: { type: Type.NUMBER },
                  annualOvercharge: { type: Type.NUMBER },
                  notes: { type: Type.STRING },
                },
                required: [
                  "applicable",
                  "currentRent",
                  "demandedRent",
                  "demandedPercent",
                  "estimatedLegalCapPercent",
                  "estimatedLegalMaxRent",
                  "annualOvercharge",
                  "notes",
                ],
              },
              findings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    status: {
                      type: Type.STRING,
                      enum: ["violation", "warning", "compliant"],
                    },
                    statusLabel: { type: Type.STRING },
                    citation: { type: Type.STRING },
                    quotedExcerpt: { type: Type.STRING },
                    plainExplanation: { type: Type.STRING },
                  },
                  required: [
                    "title",
                    "status",
                    "statusLabel",
                    "citation",
                    "quotedExcerpt",
                    "plainExplanation",
                  ],
                },
              },
              deadlines: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    urgency: {
                      type: Type.STRING,
                      enum: ["high", "medium", "standard"],
                    },
                    detail: { type: Type.STRING },
                  },
                  required: ["label", "timeframe", "urgency", "detail"],
                },
              },
              actionPlan: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ["stepNumber", "title", "detail"],
                },
              },
              suggestedLetterType: {
                type: Type.STRING,
                enum: [
                  "Contest Unlawful Rent Increase",
                  "Security Deposit Return Demand",
                  "Just Cause & Eviction Defense Inquiry",
                  "Habitability & Repair Request",
                  "Notice Period & Disclosure Clarification",
                ],
              },
              localResources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    phone: { type: Type.STRING },
                    website: { type: Type.STRING },
                    services: { type: Type.STRING },
                  },
                  required: ["name", "role", "phone", "website", "services"],
                },
              },
            },
            required: [
              "verdict",
              "verdictLabel",
              "verdictHeadline",
              "verdictSummary",
              "documentType",
              "jurisdiction",
              "rentMath",
              "findings",
              "deadlines",
              "actionPlan",
              "suggestedLetterType",
              "localResources",
            ],
          },
        },
      })
    );

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      throw new Error("The AI model returned an empty analysis. Please try again.");
    }

    const parsed = JSON.parse(rawText);
    res.json({ analysis: parsed, model: BAYLINE_MODEL });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post("/api/draft-letter", async (req, res) => {
  try {
    const body = req.body as DraftLetterBody;
    const letterType = (body.letterType ?? "Contest Unlawful Rent Increase").trim();
    const city = (body.city ?? "San Francisco").trim();
    const issueSummary = (body.issueSummary ?? "").trim();
    const langCode = body.language && SUPPORTED_LANGUAGES[body.language] ? body.language : "en";
    const targetLanguage = SUPPORTED_LANGUAGES[langCode];

    if (!issueSummary) {
      res.status(400).json({
        error: "Please describe the housing issue or run a notice audit first so the letter can cite the relevant facts.",
      });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are Bayline, a San Francisco Bay Area tenant legal-information writing assistant.
Draft a polite, firm, professional formal notice/letter from a residential tenant to a landlord or property management company.

Use this Bay Area municipal & California statutory reference:
${BAY_AREA_LAW_REFERENCE}

REQUIREMENTS:
1. Write the formal landlord letter ("letterBody" and "subjectLine") in crisp, formal, legally accurate ENGLISH (standard for California legal records and Rent Board filings), using placeholders like [Date] or [Unit Number] only where the tenant did not supply a field.
2. Cite the exact applicable municipal code or California Civil Code sections accurately. Never threaten illegal action; maintain a calm, documented paper-trail tone suitable for a Rent Board hearing or Small Claims Court record.
3. Write "nativeLanguageSummary" and "deliveryChecklist" in ${targetLanguage}, so a multilingual Bay Area tenant understands every key point of the letter they are sending and knows how to deliver it (e.g., Certified Mail with Return Receipt + email copy).`;

    const prompt = `Draft a formal tenant response letter with these details:
- Letter Purpose: ${letterType}
- Bay Area City: ${city}
- Tenant Name: ${body.tenantName?.trim() || "[Tenant Full Name]"}
- Rental Property Address: ${body.tenantAddress?.trim() || "[Street Address, Unit #, City, CA ZIP]"}
- Landlord / Management Name: ${body.landlordName?.trim() || "[Landlord or Property Management Company]"}
- Current Monthly Rent (if relevant): ${body.currentRent?.trim() || "Not specified"}
- Relevant Statutory Citations: ${body.citations?.length ? body.citations.join("; ") : "Determine based on city and issue"}
- Facts & Audit Summary: ${issueSummary}
- Tenant Preferred Language for Summary & Checklist: ${targetLanguage}`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: BAYLINE_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subjectLine: { type: Type.STRING },
              letterBody: {
                type: Type.STRING,
                description: "Complete formatted formal letter in English with line breaks.",
              },
              citationsUsed: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              nativeLanguageSummary: {
                type: Type.STRING,
                description: "Clear plain-language summary of what this letter states and requests, written in the tenant's chosen language.",
              },
              deliveryChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-5 practical steps for sending and documenting this letter, in the tenant's chosen language.",
              },
            },
            required: [
              "subjectLine",
              "letterBody",
              "citationsUsed",
              "nativeLanguageSummary",
              "deliveryChecklist",
            ],
          },
        },
      })
    );

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      throw new Error("The AI model returned an empty letter draft. Please try again.");
    }

    const parsed = JSON.parse(rawText);
    res.json({ draft: parsed, model: BAYLINE_MODEL });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post("/api/ask-counsel", async (req, res) => {
  try {
    const body = req.body as AskCounselBody;
    const question = (body.question ?? "").trim();
    const city = (body.city ?? "San Francisco Bay Area").trim();
    const langCode = body.language && SUPPORTED_LANGUAGES[body.language] ? body.language : "en";
    const targetLanguage = SUPPORTED_LANGUAGES[langCode];

    if (!question) {
      res.status(400).json({ error: "Please enter a question about Bay Area tenant rights." });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are Bayline, a grounded San Francisco Bay Area tenant-rights advisor.
Answer the resident's question clearly, accurately, and concisely in ${targetLanguage}.
Use Google Search to verify current annual allowable rent increase percentages (CPI adjustments), current municipal relocation payment schedules, recent California tenant laws (such as AB 12 security deposit limits and SB 567 no-fault eviction protections), and active Bay Area local legal aid organizations.
Structure your answer with short paragraphs and concise bullet points (plain clean prose, no raw markdown code blocks). Always clarify whether a rule depends on the building's construction year or unit count, and note that this is legal information rather than attorney representation.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: BAYLINE_MODEL,
        contents: `Jurisdiction focus: ${city}\nResident question: ${question}`,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      })
    );

    const answer = (response.text ?? "").trim();
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const seen = new Set<string>();
    const sources: Array<{ title: string; uri: string }> = [];

    for (const chunk of chunks) {
      const web = chunk.web;
      if (web?.uri && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({
          title: web.title || web.uri,
          uri: web.uri,
        });
      }
    }

    res.json({
      answer,
      sources,
      model: BAYLINE_MODEL,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Bayline server running at http://localhost:${port}`);
  });
}

startServer();
