from app.models.scoring_config import ScoringConfig

# Solve count at which linear decay bottoms out at decay_min_points_pct of
# base points. Not admin-configurable in the MVP scoring_config table (only
# the floor % and curve type are) — a fixed, documented constant keeps the
# decay curve predictable rather than another tunable admins have to reason
# about.
DECAY_SOLVES_TO_FLOOR = 50


def compute_points(base_points: int, solve_count_before: int, config: ScoringConfig) -> int:
    floor = base_points * float(config.decay_min_points_pct)

    if config.decay_curve == "linear":
        progress = min(solve_count_before, DECAY_SOLVES_TO_FLOOR) / DECAY_SOLVES_TO_FLOOR
        points = base_points - (base_points - floor) * progress
    else:
        points = base_points

    if solve_count_before == 0:
        points *= 1 + float(config.first_blood_bonus_pct)

    return round(points)
