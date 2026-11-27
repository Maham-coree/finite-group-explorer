"""Permutation calculations for assigning distinct roles to students."""

from itertools import permutations
from typing import Iterable, Mapping, Sequence

DEFAULT_STUDENTS = ("Ali", "Sara", "Ahmed", "Ayesha", "Hamza")
DEFAULT_ROLES = ("Introduction", "Main Explanation", "Conclusion")
MAX_GENERATED_ARRANGEMENTS = 10_000


def factorial(value: int) -> int:
    """Return value! for a non-negative integer."""
    if type(value) is not int or value < 0:
        raise ValueError("Factorial is defined here only for non-negative integers.")
    result = 1
    for factor in range(2, value + 1):
        result *= factor
    return result


def n_permutations_r(n: int, r: int) -> int:
    """Calculate nPr = n! / (n-r)! for 0 <= r <= n."""
    if type(n) is not int or type(r) is not int or n < 0 or r < 0 or r > n:
        raise ValueError("n and r must be integers with 0 <= r <= n.")
    return factorial(n) // factorial(n - r)


def validate_inputs(
    students: Sequence[str], roles: Sequence[str]
) -> tuple[tuple[str, ...], tuple[str, ...]]:
    """Normalize names and validate that roles can be assigned without repetition."""
    normalized_students = _normalize_names(students, "students")
    normalized_roles = _normalize_names(roles, "roles")
    if len(normalized_roles) > len(normalized_students):
        raise ValueError("There cannot be more roles than available students.")
    return normalized_students, normalized_roles


def _normalize_names(names: Sequence[str], label: str) -> tuple[str, ...]:
    if isinstance(names, (str, bytes)) or not isinstance(names, Sequence) or not names:
        raise ValueError(f"Provide at least one {label[:-1]}.")
    normalized: list[str] = []
    seen: set[str] = set()
    for name in names:
        if not isinstance(name, str):
            raise ValueError(f"Every {label[:-1]} name must be text.")
        clean_name = name.strip()
        if not clean_name or len(clean_name) > 100:
            raise ValueError(f"Each {label[:-1]} name must contain 1 to 100 characters.")
        key = clean_name.casefold()
        if key in seen:
            raise ValueError(f"{label.capitalize()} must not contain duplicate names.")
        seen.add(key)
        normalized.append(clean_name)
    return tuple(normalized)


def count_arrangements(
    students: Sequence[str] = DEFAULT_STUDENTS,
    roles: Sequence[str] = DEFAULT_ROLES,
) -> int:
    """Return the number of ordered, non-repeating role assignments."""
    clean_students, clean_roles = validate_inputs(students, roles)
    return n_permutations_r(len(clean_students), len(clean_roles))


def generate_assignments(
    students: Sequence[str] = DEFAULT_STUDENTS,
    roles: Sequence[str] = DEFAULT_ROLES,
) -> list[dict[str, str]]:
    """Generate each role-to-student assignment exactly once."""
    clean_students, clean_roles = validate_inputs(students, roles)
    count = n_permutations_r(len(clean_students), len(clean_roles))
    if count > MAX_GENERATED_ARRANGEMENTS:
        raise ValueError(
            f"Generating {count:,} assignments exceeds the limit of "
            f"{MAX_GENERATED_ARRANGEMENTS:,}. Reduce the number of students or roles."
        )
    assignments = [
        dict(zip(clean_roles, selected_students))
        for selected_students in permutations(clean_students, len(clean_roles))
    ]
    if not all(validate_assignment(item, clean_students, clean_roles) for item in assignments):
        raise ValueError("Generated assignments did not pass validation.")
    if not all_assignments_unique(assignments):
        raise ValueError("Generated assignments are not unique.")
    return assignments


def validate_assignment(
    assignment: Mapping[str, str], students: Sequence[str], roles: Sequence[str]
) -> bool:
    """Check that an assignment covers every role with distinct known students."""
    return (
        set(assignment) == set(roles)
        and len(assignment) == len(roles)
        and all(student in students for student in assignment.values())
        and len(set(assignment.values())) == len(assignment)
    )


def all_assignments_unique(assignments: Iterable[Mapping[str, str]]) -> bool:
    """Return whether every role mapping in a collection is unique."""
    seen: set[tuple[tuple[str, str], ...]] = set()
    for assignment in assignments:
        key = tuple(sorted(assignment.items()))
        if key in seen:
            return False
        seen.add(key)
    return True


def compare_formula_and_generated(
    students: Sequence[str] = DEFAULT_STUDENTS,
    roles: Sequence[str] = DEFAULT_ROLES,
    generated_assignments: Sequence[Mapping[str, str]] | None = None,
) -> dict[str, int | bool]:
    """Compare the formula count with an enumerated assignment count."""
    formula_count = count_arrangements(students, roles)
    generated_count = (
        len(generated_assignments)
        if generated_assignments is not None
        else len(generate_assignments(students, roles))
    )
    return {
        "formula_count": formula_count,
        "generated_count": generated_count,
        "matches": formula_count == generated_count,
    }


def format_assignments(assignments: Iterable[Mapping[str, str]]) -> str:
    """Format assignments as a readable, numbered list."""
    return "\n".join(
        f"{index}. " + " | ".join(f"{role}: {student}" for role, student in assignment.items())
        for index, assignment in enumerate(assignments, start=1)
    )


def calculation_details(
    students: Sequence[str] = DEFAULT_STUDENTS,
    roles: Sequence[str] = DEFAULT_ROLES,
) -> dict[str, object]:
    """Return reusable numerical and explanatory details for nPr."""
    clean_students, clean_roles = validate_inputs(students, roles)
    n = len(clean_students)
    r = len(clean_roles)
    result = n_permutations_r(n, r)
    return {
        "students": list(clean_students),
        "roles": list(clean_roles),
        "n": n,
        "r": r,
        "formula": "nPr = n! / (n-r)!",
        "substitution": f"{n}P{r} = {n}! / ({n}-{r})!",
        "factorial_n": factorial(n),
        "factorial_n_minus_r": factorial(n - r),
        "calculation_steps": [
            f"{n}P{r} = {n}! / ({n}-{r})!",
            f"= {n}! / {n - r}!",
            f"= {factorial(n)} / {factorial(n - r)}",
            f"= {result}",
        ],
        "result": result,
    }


def lesson_details() -> dict[str, object]:
    """Return the default lesson content and its verified calculation."""
    return {
        "calculation": calculation_details(),
        "concepts": {
            "permutation": "An arrangement in which the order of selected objects matters.",
            "factorial": "For a non-negative integer n, n! is the product n × (n-1) × ... × 1, with 0! = 1.",
            "order_matters": (
                "Introduction, Main Explanation, and Conclusion are distinct positions; "
                "swapping the students changes who performs each role."
            ),
            "no_repetition": "A student can fill only one role, so each choice removes that student from later choices.",
            "why_not_combination": (
                "A combination only selects a group of students and ignores which person "
                "gets each distinct role."
            ),
            "artifact_1_connection": (
                "An arrangement is a one-to-one assignment of role positions to distinct students. "
                "Permutations of all five students form S5; selecting three role positions gives "
                "ordered partial assignments counted by 5P3. Reordering the role slots gives "
                "corresponding permutations of the selected students."
            ),
        },
        "sample_assignments": [
            {
                "Introduction": "Ali",
                "Main Explanation": "Sara",
                "Conclusion": "Ahmed",
            },
            {
                "Introduction": "Sara",
                "Main Explanation": "Ali",
                "Conclusion": "Ahmed",
            },
        ],
    }
