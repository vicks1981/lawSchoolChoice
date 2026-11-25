"""
Antigravity `run_workflow` script to scout and refresh ABA Standard 509
Disclosures and Employment Outcomes in parallel.

Run via the `run_workflow` tool:
    run_workflow(
        ScriptPath="/Users/danvickers/projects/lawSchoolChoice/scripts/workflow_aba_scout.py",
        Description="Scout ABA 509 Law School disclosures",
        Args={"state": "PA", "limit": 5}
    )
"""

import json
from pathlib import Path

ABA_SCHEMA = {
    "type": "object",
    "properties": {
        "id": {"type": "string"},
        "admissions": {
            "type": "object",
            "properties": {
                "lsat25": {"type": "integer"},
                "lsat50": {"type": "integer"},
                "lsat75": {"type": "integer"},
                "gpa25": {"type": "number"},
                "gpa50": {"type": "number"},
                "gpa75": {"type": "number"},
                "acceptanceRate": {"type": "number"},
                "classSize1L": {"type": "integer"},
            },
            "required": ["lsat25", "lsat50", "lsat75", "gpa25", "gpa50", "gpa75"],
        },
        "hasConditionalScholarships": {"type": "boolean"},
        "firstTimeBarPassRate": {"type": "number"},
        "twoYearUltimateBarPassRate": {"type": "number"},
    },
    "required": ["id", "admissions", "hasConditionalScholarships"],
}

data_path = Path(WORKSPACES[0]) / "src" / "data" / "schools.json"
schools = json.loads(data_path.read_text())

target_state = args.get("state") if isinstance(args, dict) else None
limit = args.get("limit") if isinstance(args, dict) else None

targets = [s for s in schools if not target_state or s["actualStateCode"] == target_state]
if limit:
    targets = targets[: int(limit)]

phase(f"Scouting {len(targets)} Law School ABA 509 Disclosures")


def make_scout(school):
    prompt = (
        f"Read `.agents/skills/aba509-scout/SKILL.md` and audit {school['schoolName']} "
        f"({school['city']}, {school['actualStateCode']}).\n"
        f"ABA 509 URL: {school['aba509Url']}\n"
        "Verify latest 25th/50th/75th LSAT & GPA percentiles, conditional scholarship policy, "
        "and bar passage rates."
    )
    return agent(
        prompt=prompt,
        schema=ABA_SCHEMA,
        role=f"Scout {school['schoolName']}",
    )


results = await parallel(targets, make_scout)
updates_by_id = {r["id"]: r for r in results if isinstance(r, dict) and "id" in r}

for s in schools:
    if s["id"] in updates_by_id:
        upd = updates_by_id[s["id"]]
        s["admissions"].update(upd.get("admissions", {}))
        s["financials"]["hasConditionalScholarships"] = upd.get(
            "hasConditionalScholarships", s["financials"]["hasConditionalScholarships"]
        )

out_path = Path(WORKSPACES[0]) / "src" / "data" / "schools.updated.json"
out_path.write_text(json.dumps(schools, indent=2) + "\n")
log(f"Updated {len(updates_by_id)} law schools -> {out_path}")
