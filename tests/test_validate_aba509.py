import json
import unittest
from pathlib import Path

from scripts.validate_aba509 import classify_chance, validate_dataset


class ValidateAba509Tests(unittest.TestCase):
    def setUp(self) -> None:
        self.repo_root = Path(__file__).resolve().parent.parent
        self.schools_path = self.repo_root / "src" / "data" / "schools.json"
        self.schools = json.loads(self.schools_path.read_text())

    def test_dataset_has_60_schools_and_valid_percentiles(self) -> None:
        self.assertEqual(len(self.schools), 60)
        for school in self.schools:
            adm = school["admissions"]
            self.assertLessEqual(adm["lsat25"], adm["lsat50"])
            self.assertLessEqual(adm["lsat50"], adm["lsat75"])
            self.assertLessEqual(adm["gpa25"], adm["gpa50"])
            self.assertLessEqual(adm["gpa50"], adm["gpa75"])

    def test_classify_chance_tiers(self) -> None:
        non_t14 = next(s for s in self.schools if s["tier"] != "T14")
        adm = non_t14["admissions"]
        self.assertEqual(classify_chance(adm["lsat75"], adm["gpa50"], non_t14), "Safety")
        self.assertEqual(classify_chance(adm["lsat50"], adm["gpa50"], non_t14), "Target")
        self.assertEqual(classify_chance(adm["lsat50"], adm["gpa25"] - 0.1, non_t14), "Splitter")
        self.assertEqual(classify_chance(140, 2.5, non_t14), "High Reach")

    def test_validate_dataset_executes_cleanly(self) -> None:
        validate_dataset(self.schools_path, 165, 3.78)


if __name__ == "__main__":
    unittest.main()
