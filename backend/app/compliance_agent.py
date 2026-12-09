import re
import time


class ComplianceAgent:

    REQUIRED_FIELDS = [
        "battery_id",
        "serial_number",
        "manufacturer",
        "chemistry",
        "capacity_wh",
        "manufactured_at",
        "metadata_uri",
        "data_hash"
    ]

    def analyze(self, battery: dict):

        checks = {}

        # Required data
        for field in self.REQUIRED_FIELDS:
            checks[field] = bool(battery.get(field))

        # Battery capacity
        capacity = battery.get("capacity_wh")

        checks["capacity_valid"] = (
            isinstance(capacity, int)
            and capacity > 0
        )

        # Manufacturing date
        manufactured_at = battery.get("manufactured_at")

        checks["manufacturing_date_valid"] = (
            isinstance(manufactured_at, int)
            and 0 < manufactured_at <= time.time()
        )

        # IPFS URI format
        uri = str(battery.get("metadata_uri", ""))

        checks["ipfs_uri_valid"] = bool(
            re.fullmatch(
                r"ipfs://[a-zA-Z0-9]{46,120}",
                uri
            )
        )

        # SHA-256 hash format
        checks["hash_format_valid"] = bool(
            re.fullmatch(
                r"0x[a-fA-F0-9]{64}",
                str(battery.get("data_hash", ""))
            )
        )

        # Blockchain ID format
        checks["battery_id_valid"] = bool(
            re.fullmatch(
                r"0x[a-fA-F0-9]{64}",
                str(battery.get("battery_id", ""))
            )
        )

        # Metadata verification status
        checks["metadata_verified"] = (
            battery.get("verified") is True
        )

        passed = sum(checks.values())
        total = len(checks)

        score = round(
            passed / total * 100, 2
        )

        failed_checks = [
            name
            for name, result in checks.items()
            if not result
        ]

        return {
            "agent": "Battery Compliance Agent",
            "version": "1.0.0",
            "battery_id": battery.get("battery_id"),
            "technical_score": score,
            "status": (
                "PASSED"
                if not failed_checks
                else "REVIEW_REQUIRED"
            ),
            "passed_checks": passed,
            "total_checks": total,
            "failed_checks": failed_checks,
            "checks": checks
        }