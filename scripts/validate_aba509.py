#!/usr/bin/env python3
"""
ABA Standard 509 Dataset Validator & Admissions / Merit Scholarship Simulator
for Kate Vickers (Moravian University Political Science, Class of 2029).

Usage:
  python3 scripts/validate_aba509.py
  python3 scripts/validate_aba509.py --lsat 167 --gpa 3.85
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def classify_chance(lsat: int, gpa: float, school: dict) -> str:
    adm = school["admissions"]
    if (lsat >= adm["lsat75"] and gpa >= adm["gpa50"] and school["tier"] != "T14") or (
        lsat >= adm["lsat75"] + 1 and gpa >= adm["gpa75"]
    ):
        return "Safety"
    if lsat >= adm["lsat50"] and gpa >= adm["gpa50"]:
        return "Target"
    if lsat >= adm["lsat50"] and gpa < adm["gpa50"]:
        return "Splitter"
    if gpa >= adm["gpa50"] and lsat >= adm["lsat25"] - 1:
        return "Reverse Splitter"
    if lsat >= adm["lsat25"] or (gpa >= adm["gpa25"] and lsat >= adm["lsat25"] - 3):
        return "Reach"
    return "High Reach"


def validate_dataset(data_path: Path, lsat: int, gpa: float) -> None:
    schools = json.loads(data_path.read_text())
    by_state: dict[str, int] = {}
    by_tier: dict[str, int] = {}
    by_chance: dict[str, int] = {}
    within_4h = 0
    non_conditional = 0
    pi_leaders = 0

    for s in schools:
        st = s["actualStateCode"]
        tier = s["tier"]
        ch = classify_chance(lsat, gpa, s)
        by_state[st] = by_state.get(st, 0) + 1
        by_tier[tier] = by_tier.get(tier, 0) + 1
        by_chance[ch] = by_chance.get(ch, 0) + 1
        if s.get("estimatedDriveHoursFromHome", 99) <= 4.0:
            within_4h += 1
        if not s["financials"]["hasConditionalScholarships"]:
            non_conditional += 1
        if s["outcomes"]["piPlusGovScore"] >= 30 or s["financials"]["lrapQualityScore"] == "Elite":
            pi_leaders += 1

    print(f"Validated {len(schools)} ABA-Accredited Law Schools in {data_path.name}:")
    print(f"  By Tier                    : {by_tier}")
    print(f"  By State                   : {by_state}")
    print(f"  <= 4h Drive from Home      : {within_4h}/{len(schools)} schools")
    print(f"  3-Yr Guaranteed Aid        : {non_conditional}/{len(schools)} schools (non-conditional)")
    print(f"  Public Interest / LRAP Top : {pi_leaders}/{len(schools)} schools")
    print(f"  Kate's Chances ({lsat} / {gpa:.2f}) : {by_chance}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Validate ABA 509 Law School Dataset.")
    parser.add_argument("--lsat", type=int, default=165, help="Simulated LSAT score")
    parser.add_argument("--gpa", type=float, default=3.78, help="Simulated cumulative LSAC GPA")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    target_file = repo_root / "src" / "data" / "schools.json"
    validate_dataset(target_file, args.lsat, args.gpa)
