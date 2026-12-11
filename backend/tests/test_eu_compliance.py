import unittest
from datetime import date

from backend.app.eu_compliance import EUComplianceEngine


class TestEUCompliance(unittest.TestCase):

    def setUp(self):
        self.engine = EUComplianceEngine
        self.market_date = date(2027, 3, 1)

    def test_ev(self):
        result = self.engine.assess(
            "EV", 75000, self.market_date
        )
        self.assertEqual(result["status"], "PASSPORT_REQUIRED")

    def test_lmt(self):
        result = self.engine.assess(
            "LMT", 500, self.market_date
        )
        self.assertEqual(result["status"], "PASSPORT_REQUIRED")

    def test_industrial_boundary(self):
        result = self.engine.assess(
            "INDUSTRIAL", 2000, self.market_date
        )
        self.assertEqual(result["status"], "OUT_OF_SCOPE")

    def test_industrial_above_boundary(self):
        result = self.engine.assess(
            "INDUSTRIAL", 2001, self.market_date
        )
        self.assertEqual(result["status"], "PASSPORT_REQUIRED")

    def test_portable(self):
        result = self.engine.assess(
            "PORTABLE", 100, self.market_date
        )
        self.assertEqual(result["status"], "OUT_OF_SCOPE")

    def test_unknown_category(self):
        result = self.engine.assess(
            "UNKNOWN", 5000, self.market_date
        )
        self.assertEqual(
            result["status"], "CATEGORY_REVIEW_REQUIRED"
        )

    def test_before_deadline(self):
        result = self.engine.assess(
            "EV", 75000, date(2027, 2, 17)
        )
        self.assertEqual(
            result["status"], "BEFORE_APPLICATION_DATE"
        )

    def test_exact_deadline(self):
        result = self.engine.assess(
            "EV", 75000, date(2027, 2, 18)
        )
        self.assertEqual(result["status"], "PASSPORT_REQUIRED")

    def test_missing_market_date(self):
        result = self.engine.assess("EV", 75000)
        self.assertEqual(
            result["status"], "MARKET_DATE_REQUIRED"
        )

    def test_invalid_capacity(self):
        with self.assertRaises(ValueError):
            self.engine.assess("EV", 0)

    def test_not_certified(self):
        result = self.engine.assess(
            "EV", 75000, self.market_date
        )
        self.assertFalse(result["certified"])


if __name__ == "__main__":
    unittest.main()