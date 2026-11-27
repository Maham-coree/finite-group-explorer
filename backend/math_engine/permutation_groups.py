from math import factorial, lcm
from itertools import permutations


def validate_permutation(values: list[int], n: int) -> list[int]:
    if len(values) != n or sorted(values) != list(range(1, n + 1)):
        raise ValueError(f"permutation must contain each integer from 1 to {n} exactly once")
    return values


def compose(left: list[int], right: list[int]) -> list[int]:
    n = len(left)
    validate_permutation(left, n)
    validate_permutation(right, n)
    # Apply right first, then left: left ∘ right.
    return [left[right[i - 1] - 1] for i in range(1, n + 1)]


def composition_steps(left: list[int], right: list[int]) -> list[dict[str, int]]:
    n = len(left)
    validate_permutation(left, n)
    validate_permutation(right, n)
    return [
        {"input": value, "right_image": right[value - 1], "left_image": left[right[value - 1] - 1]}
        for value in range(1, n + 1)
    ]


def cycle_notation(permutation: list[int]) -> str:
    cycles = cycle_decomposition(permutation)
    return "".join(f"({' '.join(map(str, cycle))})" for cycle in cycles) or "e"


def cycle_type(permutation: list[int]) -> list[int]:
    validate_permutation(permutation, len(permutation))
    lengths = [len(cycle) for cycle in cycle_decomposition(permutation)]
    lengths.extend([1] * (len(permutation) - sum(lengths)))
    return sorted(lengths, reverse=True)


def inverse(permutation: list[int]) -> list[int]:
    n = len(permutation)
    validate_permutation(permutation, n)
    result = [0] * n
    for i, value in enumerate(permutation, 1):
        result[value - 1] = i
    return result


def cycle_decomposition(permutation: list[int]) -> list[list[int]]:
    n = len(permutation)
    validate_permutation(permutation, n)
    seen = set()
    cycles = []
    for start in range(1, n + 1):
        if start in seen:
            continue
        cycle = []
        current = start
        while current not in seen:
            seen.add(current)
            cycle.append(current)
            current = permutation[current - 1]
        if len(cycle) > 1:
            cycles.append(cycle)
        elif len(cycle) == 1:
            pass
    return cycles


def permutation_order(permutation: list[int]) -> int:
    cycles = cycle_decomposition(permutation)
    result = 1
    for cycle in cycles:
        result = lcm(result, len(cycle))
    return result


def parity(permutation: list[int]) -> dict:
    validate_permutation(permutation, len(permutation))
    inversions = sum(permutation[i] > permutation[j] for i in range(len(permutation)) for j in range(i + 1, len(permutation)))
    even = inversions % 2 == 0
    return {"even": even, "odd": not even, "sign": 1 if even else -1, "inversions": inversions}


def permutation_data(permutation: list[int]) -> dict:
    n = len(permutation)
    validate_permutation(permutation, n)
    inv = inverse(permutation)
    return {
        "permutation": permutation,
        "inverse": inv,
        "cycles": cycle_decomposition(permutation),
        "cycle_notation": cycle_notation(permutation),
        "cycle_type": cycle_type(permutation),
        "order": permutation_order(permutation),
        "parity": parity(permutation),
        "mapping": {str(i): permutation[i - 1] for i in range(1, n + 1)},
    }


def symmetric_data(n: int, alternating: bool = False) -> dict:
    if n < 1 or n > 8:
        raise ValueError("n must be between 1 and 8")
    items = list(permutations(range(1, n + 1)))
    if alternating:
        items = [item for item in items if parity(list(item))["even"]]
    entries = []
    distribution = {}
    for item in items:
        values = list(item)
        order = permutation_order(values)
        distribution[str(order)] = distribution.get(str(order), 0) + 1
        entries.append({
            "permutation": values,
            "cycles": cycle_decomposition(values),
            "cycle_notation": cycle_notation(values),
            "cycle_type": cycle_type(values),
            "order": order,
            "parity": parity(values),
        })
    name = f"A_{n}" if alternating else f"S_{n}"
    return {
        "name": name,
        "n": n,
        "elements": entries,
        "count": len(entries),
        "expected_count": factorial(n) // 2 if alternating and n >= 2 else factorial(n),
        "order_distribution": dict(sorted(distribution.items(), key=lambda item: int(item[0]))),
    }
