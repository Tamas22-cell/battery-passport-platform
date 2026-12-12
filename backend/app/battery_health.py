class BatteryHealthEngine:
    VERSION = "1.0.0"

    @staticmethod
    def assess(
        design_capacity_wh: float,
        current_capacity_wh: float,
        remaining_energy_wh: float
    ):
        if design_capacity_wh <= 0 or current_capacity_wh <= 0:
            raise ValueError("Capacity must be positive")

        if not 0 <= remaining_energy_wh <= current_capacity_wh:
            raise ValueError("Invalid remaining energy")

        soh = current_capacity_wh / design_capacity_wh * 100
        soc = remaining_energy_wh / current_capacity_wh * 100
        degradation = max(0, 100 - soh)

        if soh >= 90:
            status = "EXCELLENT"
        elif soh >= 80:
            status = "GOOD"
        elif soh >= 70:
            status = "DEGRADED"
        else:
            status = "CRITICAL"

        return {
            "engine": "Battery Health Analytics",
            "version": BatteryHealthEngine.VERSION,
            "soh_percent": round(soh, 2),
            "soc_percent": round(soc, 2),
            "degradation_percent": round(degradation, 2),
            "health_status": status,
            "assessment_mode": "capacity_based"
        }
