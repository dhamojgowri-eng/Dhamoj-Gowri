import type { SampleNotice } from "../types/bayline";

export const SAMPLE_NOTICES: SampleNotice[] = [
  {
    id: "sf-rent-hike",
    title: "SF Mission 11.5% Rent Hike",
    city: "San Francisco",
    buildingType: "Multi-unit apartment built before 1979",
    category: "Rent Increase",
    noticeText: `NOTICE OF CHANGE IN TERMS OF TENANCY (RENT INCREASE)
Date of Notice: November 15, 2026
To: Elena Morales, Apt 3B, 2840 Folsom Street, San Francisco, CA 94110
From: Pacific Crest Residential Management LLC

Please be advised that effective December 15, 2026 (30 days from today), your monthly base rent for the above-referenced apartment (6-unit Edwardian building constructed in 1924) will increase from $2,600.00 per month to $2,900.00 per month (an increase of $300.00 / 11.5%).

This adjustment reflects rising insurance, property maintenance, and market rates in the Mission District. Failure to pay the revised rent amount on January 1, 2027 will result in a $175.00 late fee and immediate eviction proceedings.`,
  },
  {
    id: "oakland-3day",
    title: "Oakland 3-Day Notice & Late Fees",
    city: "Oakland",
    buildingType: "Multi-unit apartment built before 1979",
    category: "Eviction / Fees",
    noticeText: `THREE-DAY NOTICE TO PAY RENT OR QUIT
Date Served: Friday, November 20, 2026
Property: 418 49th Street, Unit 4, Oakland, CA 94609
Tenant: Marcus & Priya Chen

YOU ARE HEREBY NOTIFIED that within THREE (3) DAYS after service of this notice (no later than Monday, November 23, 2026), you must pay the following balance in full or quit and surrender possession of the premises:
- November Base Rent: $2,150.00
- Late Fee Penalty (10%): $215.00
- Shared Water & Trash Pass-Through Surcharge: $140.00
- Total Demand: $2,505.00

Note: No City of Oakland RAP Notice or Just Cause attachment was included with this letter. Landlord intends to terminate tenancy for non-payment unless the full $2,505.00 is wired immediately.`,
  },
  {
    id: "sanjose-deposit",
    title: "San José Security Deposit Deduction",
    city: "San José",
    buildingType: "Multi-unit apartment built 1995–2010 (15+ yrs old)",
    category: "Security Deposit",
    noticeText: `SECURITY DEPOSIT DISPOSITION STATEMENT
Date Mailed: November 28, 2026
Former Tenant: David Nguyen
Former Address: 1120 N. First Street, Apt 208, San José, CA 95112
Move-Out & Key Return Date: October 24, 2026 (35 days ago)

Original Security Deposit Held: $3,200.00
Itemized Deductions:
1. Full Interior Apartment Repainting (tenant lived in unit 4 years): $1,450.00
2. Standard Carpet Replacement (minor traffic wear in hallway): $1,100.00
3. General Move-Out Cleaning Fee: $450.00
4. Administrative Inspection Fee: $200.00

No vendor invoices or receipts are attached. Remaining Refund Due: $0.00.`,
  },
  {
    id: "mv-nonrenewal",
    title: "Mountain View No-Fault Non-Renewal",
    city: "Mountain View",
    buildingType: "Multi-unit apartment built 1980–1994",
    category: "Lease Termination",
    noticeText: `60-DAY NOTICE OF NON-RENEWAL OF LEASE
Date: November 10, 2026
To: Sofia Reyes, 760 Castro Street, Unit 12, Mountain View, CA 94041
Property Details: 24-unit apartment complex built in 1986.

Your 12-month lease expires on January 10, 2027. Ownership has elected not to renew your lease agreement so that we can upgrade flooring and cabinets across the building and re-list units at current Silicon Valley market rents.

Please vacate and return all keys by January 10, 2027. Because your lease is simply expiring, no relocation assistance or permits are being provided.`,
  },
];
