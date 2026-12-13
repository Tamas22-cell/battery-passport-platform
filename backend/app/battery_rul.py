import math


class BatteryRULEngine:
    VERSION = "1.0.0"

    @staticmethod
    def predict(
        current_soh: float,
        degradation_per_cycle: float,
        cycles_per_day: float,
        eol_threshold: float = 80.0
    ):
        values = (
            current_soh,
            degradation_per_cycle,
            cycles_per_day,
            eol_threshold
        )

        if not all(math.isfinite(v) for v in values):
            raise ValueError("Values must be finite")

        if not 0 <= current_soh <= 100:
            raise ValueError("Invalid SoH")

        if degradation_per_cycle <= 0 or cycles_per_day <= 0:
            raise ValueError("Rates must be positive")

        if not 0 < eol_threshold < 100:
            raise ValueError("Invalid EOL threshold")

        remaining_cycles = math.ceil(
            max(0, current_soh - eol_threshold)
            / degradation_per_cycle
        )

        remaining_days = remaining_cycles / cycles_per_day

        if remaining_cycles == 0:
            risk = "CRITICAL"
        elif remaining_days <= 90:
            risk = "HIGH"
        elif remaining_days <= 365:
            risk = "MEDIUM"
        else:
            risk = "LOW"

        return {
            "engine": "Battery RUL Prediction",
            "version": BatteryRULEngine.VERSION,
            "current_soh": current_soh,
            "eol_threshold": eol_threshold,
            "remaining_cycles": remaining_cycles,
            "remaining_days": round(remaining_days, 2),
            "remaining_years": round(remaining_days / 365.25, 2),
            "risk_level": risk,
            "prediction_model": "linear_degradation",
            "validated": False
        }
