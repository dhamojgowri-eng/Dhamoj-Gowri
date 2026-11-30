import { GoogleGenAI } from "@google/genai";

export const BAYLINE_MODEL = "gemini-4-hydrogen";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Check your API key in Settings > Secrets."
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedClient;
}

export const BAY_AREA_LAW_REFERENCE = `
BAY AREA TENANT PROTECTION REFERENCE (9 COUNTIES — CALIFORNIA):

1. SAN FRANCISCO (San Francisco Rent Ordinance — SF Admin. Code Ch. 37)
   - Rent Control: Multi-unit residential buildings with a Certificate of Occupancy on or before June 13, 1979.
   - Annual Allowable Increase: 60% of regional Bay Area CPI (typically 1.4%–3.6% annually; adjusted every March 1). Banking of unused increases is permitted only with strict notice rules.
   - Just Cause Eviction: Applies to almost all residential units (including post-1979 units) after initial tenancy; 16 enumerated just causes. Relocation payments required for no-fault evictions (owner move-in, Ellis Act, demolition).
   - Notice Periods (CA Civil Code §827): 30 days for increases <=10%; 90 days for cumulative increases >10% within 12 months.
   - Governing Agency: San Francisco Rent Board (415-252-4600, sf.gov/rentboard). Legal Aid: Eviction Defense Collaborative (415-659-9184), San Francisco Tenants Union, Bay Area Legal Aid.

2. OAKLAND (Rent Adjustment Program — OMC 8.22.010; Just Cause — OMC 8.22.300)
   - Rent Control: Multi-unit properties built on or before January 1, 1983 (and certain ADUs/exemptions apply).
   - Annual Allowable Increase: 60% of regional CPI, capped at 3% maximum per year (effective August 1 each year).
   - Just Cause Eviction: Applies to most units (Measure EE / Measure V expanded coverage to newer units and single-family homes after 10 years, with exemptions for owner-occupied duplex/triplex). Landlords must file notices with Oakland RAP.
   - Mandatory RAP Notice: Rent increase notices in covered units are INVALID unless accompanied by the official City of Oakland "Notice to Tenants of the Residential Rent Adjustment Program" (RAP Notice).
   - Governing Agency: Oakland Rent Adjustment Program (510-238-3721). Legal Aid: Centro Legal de la Raza (510-437-1554), East Bay Community Law Center, Causa Justa :: Just Cause.

3. BERKELEY (Rent Stabilization and Eviction for Good Cause Ordinance — BMC 13.76)
   - Rent Control: Most multi-unit properties built before June 1980 (and Measure BB / updated coverage rules).
   - Annual General Adjustment (AGA): 65% of regional CPI, capped at 5% maximum (or lower per Rent Board annual ceiling; effective Jan 1). Landlord must be in substantial compliance with registration and habitability to take AGA.
   - Just Cause Eviction: Broad coverage including most post-1980 units; strict relocation assistance for no-fault evictions.
   - Governing Agency: Berkeley Rent Stabilization Board (510-981-7368). Legal Aid: East Bay Community Law Center (510-548-4040).

4. SAN JOSÉ (Apartment Rent Ordinance — SJMC 17.23; Tenant Protection Ordinance — SJMC 17.23.1200)
   - Rent Control (ARO): Apartments with 3+ units built and occupied on or before September 7, 1979.
   - Annual Allowable Increase: Fixed flat cap of 5% maximum once per 12-month period (no banking).
   - Tenant Protection Ordinance (TPO): Just Cause protections apply to apartments with 3+ units (including newer buildings) and unpermitted units. Requires written copy of eviction notice sent to City of San José Housing Department within 3 days.
   - Governing Agency: San José Housing Department Rent Stabilization Program (408-975-4480). Legal Aid: Law Foundation of Silicon Valley (408-280-2424).

5. MOUNTAIN VIEW (Community Stabilization and Fair Rent Act — CSFRA)
   - Rent Control: Multi-family properties with 3+ units built before February 1, 1995.
   - Annual General Adjustment: 100% of CPI, with a floor of 2% and a strict ceiling of 5% once per year (effective Sept 1).
   - Just Cause Eviction: Applies to covered 3+ unit buildings built before Dec 23, 2016; relocation assistance required for no-fault evictions for eligible households.
   - Governing Agency: Mountain View Rent Stabilization Program (650-903-6136). Legal Aid: Community Legal Services in East Palo Alto (CLSEPA), Project Sentinel.

6. RICHMOND (Fair Rent, Just Cause for Eviction, and Homeowner Protection Ordinance — RMC 11.100)
   - Rent Control: Multi-unit properties built before February 1, 1995.
   - Annual General Adjustment: 60% of CPI, capped at 3% maximum (Measure P).
   - Just Cause: Broad coverage across most rental units; mandatory filing of notices with Richmond Rent Board.
   - Governing Agency: Richmond Rent Program (510-234-7368). Legal Aid: Bay Area Legal Aid (Contra Costa).

7. ALAMEDA (Rent Control, Limitations on Evictions and Relocation Payments — AMC 6-58.10)
   - Rent Control: Multi-unit properties built before February 1, 1995.
   - Annual General Adjustment: 70% of CPI, with a floor of 1% and ceiling of 5%.
   - Just Cause & Relocation: Applies broadly across residential rental units including single-family homes; requires substantial relocation payments for no-fault terminations.
   - Governing Agency: Alameda Rent Program (510-747-4346).

8. HAYWARD (Residential Rent Stabilization and Tenant Protection Ordinance — HMC Ch. 12, Art. 1)
   - Rent Control: Multi-unit properties built on or before July 1, 1979 (5% annual cap, banking allowed up to 10% total).
   - Just Cause Eviction: Applies to virtually all residential rental units in Hayward regardless of age.
   - Governing Agency: Hayward Rent Review Office (510-583-4454).

9. EAST PALO ALTO (Rent Stabilization and Just Cause for Eviction Ordinance)
   - Rent Control: Multi-family properties built before January 1, 1988; 80% of CPI, capped at 10% (typically 2%–4%).
   - Just Cause: Broad coverage; strong anti-harassment provisions.
   - Legal Aid: Community Legal Services in East Palo Alto (CLSEPA, 650-326-6440).

10. SANTA ROSA / SONOMA & OTHER BAY AREA CITIES + CALIFORNIA STATEWIDE BASELINE (AB 1482 — Tenant Protection Act, CA Civil Code §§1946.2 & 1947.12)
   - Applies statewide to most residential buildings 15+ years old that are NOT covered by a stricter local ordinance (single-family homes/condos are exempt ONLY if not owned by a corporation/REIT AND the landlord gave mandatory written statutory exemption notice).
   - Rent Cap: 5% + local regional CPI, never exceeding 10% total in any 12-month period.
   - Just Cause Eviction (SB 567 strengthened effective April 1, 2024): Applies after 12 months of tenancy. No-fault evictions (owner move-in, substantial remodel) require strict documentation, permits for remodels, and 1 month's rent relocation assistance.

KEY CALIFORNIA STATEWIDE STATUTES (APPLY EVERYWHERE IN THE BAY AREA):
- Security Deposits (CA Civil Code §1950.5 & AB 12): Effective July 1, 2024, security deposits are capped at 1 month's rent for most landlords (2 months only for qualifying small landlords with <=2 properties totaling <=4 units). Landlord MUST return deposit or provide an itemized statement + receipts (for deductions >=$125) within 21 calendar days of move-out. Cannot charge for ordinary wear and tear. Bad-faith retention allows up to 2x statutory damages in Small Claims Court.
- Notice Periods for Rent Increases (CA Civil Code §827): 30 days written notice if cumulative increase in 12 months is <=10%; 90 days written notice if >10%. Improper notice period voids the effective date.
- Habitability (CA Civil Code §§1941.1, 1942): Landlords must maintain waterproofing, plumbing, heating, electricity, clean grounds, working locks, and pest-free conditions. Retaliation for requesting repairs or contacting code enforcement is illegal under CA Civil Code §1942.5 (180-day presumption).
- Notice to Pay or Quit (CA CCP §1161(2)): 3-Day Notice to Pay Rent or Quit CANNOT include late fees, utility charges, or non-rent charges unless strictly allowed and never exceed actual rent owed; must exclude weekends and judicial holidays from the 3-day count; must state exact amount due and payment details.
- Late Fees (CA Civil Code §1671(d)): Residential late fees must reflect reasonable actual administrative damages; excessive punitive late fees (e.g., 10% or $200/day) are generally unenforceable liquidated damages in California.
- Entry Notice (CA Civil Code §1954): Landlord must provide at least 24 hours written notice before entering a unit (except emergencies), during normal business hours.
`;

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 403,
      message:
        "Gemini API authentication failed. Please check your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      message:
        "Gemini API rate limit reached. Please wait a moment and try again, or verify your quota in Settings > Secrets.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 404,
      message:
        "Requested Gemini model was not found. Please verify model availability.",
    };
  }
  return {
    status: 500,
    message: raw || "An unexpected error occurred while contacting the AI model.",
  };
}

export async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      const isRetryable =
        msg.includes("503") ||
        msg.includes("unavailable") ||
        msg.includes("timeout") ||
        msg.includes("econnreset");
      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}
