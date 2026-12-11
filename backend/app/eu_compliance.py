from datetime import date


class EUComplianceEngine:

    VERSION = "1.0.0"
    REGULATION = "EU 2023/1542"
    DEADLINE = date(2027, 2, 18)

    @classmethod
    def assess(
        cls,
        category: str,
        capacity_wh: int,
        market_date: date | None = None,
    ) -> dict:

        category = category.strip().upper()

        if capacity_wh <= 0:
            raise ValueError("Invalid battery capacity")

        valid_categories = {
            "EV", "LMT", "INDUSTRIAL",
            "PORTABLE", "SLI"
        }

        if category not in valid_categories:
            in_scope = None
        else:
            in_scope = (
                category in {"EV", "LMT"}
                or (
                    category == "INDUSTRIAL"
                    and capacity_wh > 2000
                )
            )

        if in_scope is None:
            status = "CATEGORY_REVIEW_REQUIRED"

        elif not in_scope:
            status = "OUT_OF_SCOPE"

        elif market_date is None:
            status = "MARKET_DATE_REQUIRED"

        elif market_date < cls.DEADLINE:
            status = "BEFORE_APPLICATION_DATE"

        else:
            status = "PASSPORT_REQUIRED"

        return {
            "engine": "EU Battery Compliance Engine",
            "version": cls.VERSION,
            "regulation": cls.REGULATION,
            "article": 77,
            "battery_category": category,
            "capacity_kwh": capacity_wh / 1000,
            "in_scope": in_scope,
            "application_date": cls.DEADLINE.isoformat(),
            "status": status,
            "certified": False
        }
    