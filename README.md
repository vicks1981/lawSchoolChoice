# Class of 2029 Law School Choice & ABA 509 Dashboard

Interactive law school comparison dashboard, ABA Standard 509 admissions & merit scholarship simulator, Public Interest LRAP/PSLF debt modeler, and 2026–2029 pre-law roadmap built for **Kate Vickers** (**Moravian University**, Class of 2029 Political Science major).

---

## Quick Start

In your terminal from `/Users/danvickers/projects/lawSchoolChoice`:

```bash
npm install
npm run dev
```

The dashboard runs on **http://localhost:5175** (with `--host` LAN access and `/api/user-state` file sync so any device on your home network shares the same saved state in `data/user-state.json`).

To validate the 60-school ABA 509 dataset and simulate Kate's admission chances from the CLI:

```bash
python3 scripts/validate_aba509.py --lsat 165 --gpa 3.78
```

---

## Key Features

1. **60-School ABA Standard 509 Dataset (`src/data/schools.json`):**
   - Covers every ABA-accredited law school in **PA (9), NJ & DE (3), MD & DC (8), and NY (14)**, plus all **National T14** and **Top Super-Regional** programs.
   - Includes 25th/50th/75th LSAT & GPA percentiles, tuition, grant percentiles, **Conditional Scholarship red-flag warnings**, Public Interest LRAP ratings, named scholarships (e.g., Penn Toll, NYU Root-Tilden-Kern, Georgetown Blume, American PIPS, Villanova Girard-diCarlo, Temple Rubin), Bar Passage rates, and Employment distributions (`PI+Gov %` vs. `BL+FC %`).
2. **Real-Time LSAT & GPA Simulator Bar:**
   - Sliding Kate's target LSAT (`148–180`) or Moravian cumulative GPA (`3.00–4.00`) in the top header recalculates her admission classification (`Safety`, `Target`, `Splitter`, `Reverse Splitter`, `Reach`, `High Reach`) and projected 3-year merit scholarship across all 60 schools immediately.
3. **3-Year Scholarship, Net Debt & Public Interest LRAP / PSLF Modeler:**
   - Compares **Path A (Public Interest / Government + School LRAP + 10-Yr PSLF)** monthly out-of-pocket payments against **Path B (Standard 10-Year Loan Amortization vs. Private Sector Salary)**, with per-school custom scholarship overrides and family contribution sliders.
4. **Head-to-Head Career Outcomes & Bar Matrix:**
   - Compare up to 4 law schools side-by-side with stacked employment distribution bars and 1-click regional/career presets (Philly/Delco Top 4, D.C. Policy & Public Interest, NYC Public Interest & Corporate, Full-Tuition Public Service Value).
5. **2026–2029 Pre-Law Roadmap & Admissions Email Builder:**
   - Phase-by-phase checklist from Sophomore Year at Moravian (2026–2027) through Senior Year Rolling Admissions & Scholarship Reconsideration (2028–2029), plus auto-filled email templates for **Application Fee Waivers**, **1L Class Observations**, **Public Interest Fellowship Inquiries**, and **Spring 2029 Scholarship Reconsideration**.
