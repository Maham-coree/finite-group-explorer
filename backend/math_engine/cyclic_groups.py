import math


def totient(n: int) -> int:
    if n < 1:
        raise ValueError("n must be a positive integer")
    result = n
    p = 2
    remaining = n
    while p * p <= remaining:
        if remaining % p == 0:
            while remaining % p == 0:
                remaining //= p
            result -= result // p
        p += 1
    if remaining > 1:
        result -= result // remaining
    return result


def cyclic_data(n: int) -> dict:
    if n < 1 or n > 360:
        raise ValueError("n must be between 1 and 360")
    elements = list(range(n))
    orders = {str(a): n // math.gcd(a, n) for a in elements}
    generators = [a for a in elements if math.gcd(a, n) == 1]
    inverses = {str(a): (-a) % n for a in elements}
    return {
        "n": n,
        "elements": elements,
        "identity": 0,
        "inverse": inverses,
        "orders": orders,
        "generators": generators,
        "totient": totient(n),
        "generator_count": len(generators),
        "is_cyclic": True,
        "order_distribution": {str(k): sum(v == k for v in orders.values()) for k in sorted(set(orders.values()))},
    }


def modular_add(n: int, a: int, b: int) -> int:
    if n < 1:
        raise ValueError("n must be positive")
    return (a + b) % n
