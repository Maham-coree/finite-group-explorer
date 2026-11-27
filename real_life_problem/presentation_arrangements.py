"""Public Phase 3 arrangement API, backed by the shared backend math engine."""

from backend.math_engine.presentation_arrangements import (
    DEFAULT_ROLES,
    DEFAULT_STUDENTS,
    MAX_GENERATED_ARRANGEMENTS,
    all_assignments_unique,
    calculation_details,
    compare_formula_and_generated,
    count_arrangements,
    factorial,
    format_assignments,
    generate_assignments,
    lesson_details,
    n_permutations_r,
    validate_assignment,
    validate_inputs,
)

__all__ = [
    "DEFAULT_ROLES",
    "DEFAULT_STUDENTS",
    "MAX_GENERATED_ARRANGEMENTS",
    "all_assignments_unique",
    "calculation_details",
    "compare_formula_and_generated",
    "count_arrangements",
    "factorial",
    "format_assignments",
    "generate_assignments",
    "lesson_details",
    "n_permutations_r",
    "validate_assignment",
    "validate_inputs",
]
