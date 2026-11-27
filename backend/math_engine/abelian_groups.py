from itertools import product
from math import prod


def partition(n: int) -> list[list[int]]:
    if n < 1:
        return []
    result = []

    def visit(remaining: int, minimum: int, current: list[int]):
        if remaining == 0:
            result.append(current.copy())
            return
        for part in range(minimum, remaining + 1):
            if part <= remaining:
                visit(remaining - part, part, current + [part])

    visit(n, 1, [])
    return result


def prime_factorization(n: int) -> dict[int, int]:
    factors = {}
    remaining = n
    p = 2
    while p * p <= remaining:
        while remaining % p == 0:
            factors[p] = factors.get(p, 0) + 1
            remaining //= p
        p += 1
    if remaining > 1:
        factors[remaining] = factors.get(remaining, 0) + 1
    return factors


def finite_abelian_types(n: int) -> list[dict]:
    if n < 1 or n > 10000:
        raise ValueError("n must be between 1 and 10000")
    types = []

    def selections_for_prime(p: int, exponent: int) -> list[list[int]]:
        return [[p ** k for k in parts] for parts in partition(exponent)]

    combinations = [selections_for_prime(p, e) for p, e in prime_factorization(n).items()]
    seen = set()
    for choice in product(*combinations) if combinations else [()]:
        elementary = sorted([part for group in choice for part in group], reverse=True)
        invariant = invariant_factors_from_elementary(elementary)
        key = tuple(invariant)
        if key in seen:
            continue
        seen.add(key)
        types.append({
            "invariant_factors": invariant,
            "elementary_divisors": sorted(elementary, reverse=True),
            "notation": " × ".join(f"Z_{k}" for k in invariant),
        })
    types.sort(key=lambda item: (len(item["invariant_factors"]), item["invariant_factors"]))
    return types


def invariant_factors_from_elementary(elementary: list[int]) -> list[int]:
    by_prime: dict[int, list[int]] = {}
    for value in elementary:
        remaining = value
        prime = 2
        while prime * prime <= remaining:
            if remaining % prime == 0:
                exponent = 0
                while remaining % prime == 0:
                    exponent += 1
                    remaining //= prime
                by_prime.setdefault(prime, []).append(exponent)
            prime += 1
        if remaining > 1:
            by_prime.setdefault(remaining, []).append(1)

    exponent_columns = []
    max_count = max((len(v) for v in by_prime.values()), default=0)
    for index in range(max_count):
        exponent_columns.append({
            prime: sorted(exponents, reverse=True)[index] if index < len(exponents) else 0
            for prime, exponents in by_prime.items()
        })
    factors = []
    for exponents in reversed(exponent_columns):
        factor = 1
        for prime, exponent in exponents.items():
            factor *= prime ** exponent
        factors.append(factor)
    result = factors if factors else [1]
    if prod(result) != prod(elementary):
        raise ValueError("unable to construct invariant factors")
    return result


def direct_product(factors: list[int]) -> dict:
    if not factors or len(factors) > 6 or any(n < 1 or n > 360 for n in factors):
        raise ValueError("provide at most 6 factors, each between 1 and 360")
    elements = list(product(*(range(n) for n in factors)))
    if len(elements) > 5000:
        raise ValueError("direct product is too large; maximum 5000 elements")
    invariant_factors, elementary_divisors = canonical_abelian_decomposition(factors)
    identity = tuple(0 for _ in factors)
    orders = {}
    inverses = {}
    distribution = {}
    for element in elements:
        order = 1
        for value, modulus in zip(element, factors):
            order = lcm(order, modulus // gcd(value, modulus))
        key = str(element)
        orders[key] = order
        inverses[key] = tuple((-value) % modulus for value, modulus in zip(element, factors))
        distribution[str(order)] = distribution.get(str(order), 0) + 1
    return {
        "factors": factors,
        "notation": " × ".join(f"Z_{n}" for n in factors),
        "invariant_factors": invariant_factors,
        "elementary_divisors": elementary_divisors,
        "elements": elements,
        "order": len(elements),
        "identity": identity,
        "orders": orders,
        "inverses": inverses,
        "order_distribution": dict(sorted(distribution.items(), key=lambda item: int(item[0]))),
    }


def canonical_abelian_decomposition(factors: list[int]) -> tuple[list[int], list[int]]:
    elementary = []
    for modulus in factors:
        for prime, exponent in prime_factorization(modulus).items():
            elementary.append(prime ** exponent)
    invariant = invariant_factors_from_elementary(elementary)
    if invariant == [1]:
        invariant = [1]
    return invariant, sorted(elementary, reverse=True)


def gcd(a: int, b: int) -> int:
    while b:
        a, b = b, a % b
    return a


def lcm(a: int, b: int) -> int:
    return a * b // gcd(a, b)


def compare_groups(left: list[int], right: list[int]) -> dict:
    a = direct_product(left)
    b = direct_product(right)
    isomorphic = (
        a["order"] == b["order"]
        and a["invariant_factors"] == b["invariant_factors"]
    )
    return {
        "left": a,
        "right": b,
        "same_order": a["order"] == b["order"],
        "isomorphic": isomorphic,
        "same_order_distribution": a["order_distribution"] == b["order_distribution"],
        "method": "Finite abelian groups are isomorphic exactly when their canonical invariant-factor decompositions agree (equivalently, their elementary divisors agree).",
        "order_note": "Equal group orders alone do not imply isomorphism. For finite abelian groups the full element-order data determines the type, but an order histogram is not a complete isomorphism test for finite groups in general; this comparison is restricted to abelian groups and uses their canonical invariant factors.",
    }
