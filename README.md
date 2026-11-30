# Class of 2029 Law School Choice & ABA 509 Simulator

[![CI Quality Gates](https://github.com/vicks1981/lawSchoolChoice/actions/workflows/ci.yml/badge.svg)](https://github.com/vicks1981/lawSchoolChoice/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-10b981?style=flat-square&logo=github)](https://vicks1981.github.io/lawSchoolChoice/?demo=true)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

Interactive **60-school ABA Standard 509** law school admissions & merit scholarship simulator, 3-year net debt & Public Interest **LRAP/PSLF** financial modeler, 4-school outcome comparison matrix, and pre-law roadmap with zero-backend private Cloud Sync.

---

## Architecture & Data Pipeline

```mermaid
flowchart LR
    A["ABA Standard 509 Disclosures"] --> B["Python Scouting & Validator<br/>(validate_aba509.py)"]
    B --> C["Typed 60-School Dataset<br/>(schools.json)"]
    C --> D["React + TypeScript Simulator<br/>(LSAT/GPA, COA, LRAP/PSLF)"]
    D --> E["Browser Storage / LAN JSON"]
    D --> F["Private GitHub Gist<br/>(Zero-Backend Cloud Sync)"]
```

---

## Key Features

1. **60-School ABA Standard 509 Dataset (`src/data/schools.json`):**
   - Covers ABA-accredited law schools across **PA, NJ, DE, MD, DC, and NY**, plus **National T14** and **Top Super-Regional** programs.
   - Includes 25th/50th/75th LSAT & GPA percentiles, tuition, grant percentiles, **Conditional Scholarship red-flag warnings**, Public Interest LRAP ratings, named scholarships, Bar Passage rates, and Employment distributions (`PI+Gov %` vs. `BL+FC %`).
2. **Real-Time LSAT & GPA Simulator Bar:**
   - Sliding target LSAT (`148–180`) or cumulative GPA (`3.00–4.00`) immediately recalculates admission classification (`Safety`, `Target`, `Splitter`, `Reverse Splitter`, `Reach`, `High Reach`) and projected 3-year merit scholarship across all 60 schools.
3. **3-Year Scholarship, Net Debt & Public Interest LRAP / PSLF Modeler:**
   - Compares **Path A (Public Interest / Government + School LRAP + 10-Yr PSLF)** monthly payments against **Path B (Standard 10-Year Amortization vs. Private Sector Salary)**, with custom scholarship overrides and family contribution sliders.
4. **Head-to-Head Career Outcomes & Bar Matrix:**
   - Compare up to 4 law schools side-by-side with stacked employment distribution bars and 1-click regional/career presets.
5. **Pre-Law Roadmap, Email Builder & Zero-Backend Cloud Sync:**
   - Multi-year pre-law checklist, auto-filled admissions outreach templates, and optional private GitHub Gist Cloud Sync (`#sync=...` magic device pairing) so personal data never lives in the public repository.

---

## Engineering Decisions & Tradeoffs

- **Strict Code vs. User Data Separation:** No personal profile data is hardcoded in source files. Default visits launch a clean, generic experience (or an ephemeral `?demo=true` sandbox), while real applicants persist their profile and notes privately via browser storage, LAN file sync, or an encrypted-in-fragment private GitHub Gist.
- **Deterministic Quality Gates in CI:** Both TypeScript simulation math (`classifyAdmissionChance`, `estimateScholarshipAndCOA`) and Python ABA 509 dataset invariants run in GitHub Actions on every push and pull request before deployment.
- **Zero-Backend Portability:** Static GitHub Pages hosting + optional private Gist sync eliminates server hosting cost and keeps credentials strictly on-device.

---

## Quick Start

```bash
git clone https://github.com/vicks1981/lawSchoolChoice.git
cd lawSchoolChoice
npm install
npm run dev
```

Open **http://localhost:5175** (supports `--host` LAN access and `/api/user-state` file sync into gitignored `data/user-state.json`).

### Quality Checks & CLI Validation

```bash
# TypeScript typecheck + unit & dataset tests
npm run typecheck
npm test

# Python ABA 509 dataset validator & CLI simulator
python3 -m unittest discover -s tests -v
python3 scripts/validate_aba509.py --lsat 165 --gpa 3.78

# Production build
npm run build
```

---

## License

MIT — see [LICENSE](LICENSE).
