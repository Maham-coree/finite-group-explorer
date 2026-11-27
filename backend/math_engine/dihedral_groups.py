from math import gcd
import re


def dihedral_data(n: int) -> dict:
    if n < 3 or n > 24:
        raise ValueError("n must be between 3 and 24")
    elements = [f"r{k}" for k in range(n)] + [f"s{k}" for k in range(n)]
    rotations = [f"r{k}" for k in range(n)]
    reflections = [f"s{k}" for k in range(n)]
    identity = "r0"
    orders = {f"r{k}": n // gcd(n, k) for k in range(n)}
    orders.update({f"s{k}": 2 for k in range(n)})
    inverses = {f"r{k}": f"r{(-k) % n}" for k in range(n)}
    inverses.update({f"s{k}": f"s{k}" for k in range(n)})

    center = []
    for element in elements:
        if all(operate(n, element, other) == operate(n, other, element) for other in elements):
            center.append(element)
    return {
        "n": n,
        "convention": "|D_n| = 2n",
        "order": 2 * n,
        "elements": elements,
        "rotations": rotations,
        "reflections": reflections,
        "identity": identity,
        "orders": orders,
        "inverses": inverses,
        "center": center,
        "relations": ["r^n = e", "s^2 = e", "s r s = r^{-1}", "s r^k = r^{-k} s"],
        "order_distribution": {
            str(k): sum(v == k for v in orders.values()) for k in sorted(set(orders.values()))
        },
    }


def operate(n: int, left: str, right: str) -> str:
    if n < 3 or n > 24:
        raise ValueError("n must be between 3 and 24")
    left_reflection, left_k = _parse_element(n, left)
    right_reflection, right_k = _parse_element(n, right)
    if not left_reflection and not right_reflection:
        return f"r{(left_k + right_k) % n}"
    if not left_reflection and right_reflection:
        return f"s{(right_k - left_k) % n}"
    if left_reflection and not right_reflection:
        return f"s{(left_k + right_k) % n}"
    return f"r{(right_k - left_k) % n}"


def vertex_action(n: int, element: str) -> list[int]:
    """Return the destination vertex for each source under the given D_n element."""
    if n < 3 or n > 24:
        raise ValueError("n must be between 3 and 24")
    reflection, index = _parse_element(n, element)
    if reflection:
        return [(-vertex - index) % n for vertex in range(n)]
    return [(vertex + index) % n for vertex in range(n)]


def _parse_element(n: int, element: str) -> tuple[bool, int]:
    if not isinstance(element, str):
        raise ValueError("dihedral elements must be labels such as r0 or s2")
    match = re.fullmatch(r"([rs])(0|[1-9][0-9]*)", element)
    if match is None:
        raise ValueError("dihedral elements must be labels such as r0 or s2")
    index = int(match.group(2))
    if index >= n:
        raise ValueError(f"dihedral element index must be between 0 and {n - 1}")
    return match.group(1) == "s", index
