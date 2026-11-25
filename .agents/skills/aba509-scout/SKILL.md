---
name: aba509-scout
description: Audit and update ABA Standard 509 Required Disclosures, NALP/ABA Employment Summary outcomes, Bar Passage rates, and Public Interest LRAP details for target law schools in src/data/schools.json.
---

# ABA Standard 509 & Employment Outcomes Scout Skill

When invoked to audit or refresh a law school in `src/data/schools.json`, follow these steps:

1. **ABA Standard 509 Medians & Scholarships:**
   - Verify 25th, 50th, and 75th percentile LSAT and UGPA figures from the school's latest ABA Standard 509 Information Report (`aba509Url`).
   - Verify annual in-state and out-of-state tuition, percent of students receiving grants, 25th/50th/75th grant amounts, and whether the school awards **conditional scholarships** (`hasConditionalScholarships`).
2. **ABA Employment Summary & Bar Passage:**
   - Extract 10-month employment rate, BigLaw (firms of 501+ attorneys), Federal Clerkships, Public Interest, and Government percentages.
   - Compute `blPlusFcScore = round(bigLawPercent + federalClerkshipPercent, 1)` and `piPlusGovScore = round(publicInterestPercent + governmentPercent, 1)`.
   - Verify First-Time and 2-Year Ultimate Bar Passage rates and top 3 bar jurisdictions.
3. **Public Interest Fellowships & LRAP:**
   - Document named public interest scholarships (e.g., Toll, Root-Tilden-Kern, Blume, PIPS, Rubin, PILS) and Loan Repayment Assistance Program (LRAP) terms.
