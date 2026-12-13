class BatteryLifecycleEngine:
    VERSION = "1.0.0"

    TRANSITIONS = {
        "MANUFACTURED": ["DISTRIBUTED"],
        "DISTRIBUTED": ["IN_OPERATION"],
        "IN_OPERATION": ["MAINTENANCE", "SECOND_LIFE", "RECYCLING"],
        "MAINTENANCE": ["IN_OPERATION", "SECOND_LIFE", "RECYCLING"],
        "SECOND_LIFE": ["MAINTENANCE", "RECYCLING"],
        "RECYCLING": ["RECYCLED"],
        "RECYCLED": []
    }

    @classmethod
    def validate_transition(cls, current_stage, next_stage):
        if next_stage not in cls.TRANSITIONS:
            raise ValueError("Unknown lifecycle stage")

        if current_stage is None:
            if next_stage != "MANUFACTURED":
                raise ValueError("Lifecycle must start with MANUFACTURED")
            return True

        if next_stage not in cls.TRANSITIONS.get(current_stage, []):
            raise ValueError(
                f"Invalid transition: {current_stage} -> {next_stage}"
            )

        return True

    @classmethod
    def allowed_transitions(cls, current_stage):
        if current_stage is None:
            return ["MANUFACTURED"]

        return list(cls.TRANSITIONS.get(current_stage, []))
