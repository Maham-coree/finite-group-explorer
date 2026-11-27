from math_engine.cyclic_groups import cyclic_data
from math_engine.abelian_groups import direct_product
from math_engine.dihedral_groups import dihedral_data, operate
from math_engine.permutation_groups import compose, cycle_notation, permutation_data
from itertools import permutations


def cayley_table(group_type: str, parameter: int, factors: list[int] | None = None) -> dict:
    if group_type == "cyclic":
        data = cyclic_data(parameter)
        elements = data["elements"]
        operation = lambda a, b: (a + b) % parameter
        inverses = data["inverse"]
    elif group_type == "abelian":
        if not factors:
            raise ValueError("factors are required for an abelian group")
        data = direct_product(factors)
        elements = data["elements"]
        operation = lambda a, b: tuple((x + y) % modulus for x, y, modulus in zip(a, b, factors))
        inverses = data["inverses"]
    elif group_type == "permutation":
        if parameter not in (3, 4):
            raise ValueError("permutation Cayley tables are supported only for S_3 and S_4")
        elements = [list(values) for values in permutations(range(1, parameter + 1))]
        element_data = [permutation_data(element) for element in elements]
        data = {
            "notation": f"S_{parameter}",
            "identity": list(range(1, parameter + 1)),
            "orders": {str(item["permutation"]): item["order"] for item in element_data},
            "order_distribution": {},
        }
        for item in element_data:
            order_key = str(item["order"])
            data["order_distribution"][order_key] = data["order_distribution"].get(order_key, 0) + 1
        operation = compose
        inverses = {str(item["permutation"]): item["inverse"] for item in element_data}
    elif group_type == "dihedral":
        data = dihedral_data(parameter)
        elements = data["elements"]
        operation = lambda a, b: operate(parameter, a, b)
        inverses = data["inverses"]
    else:
        raise ValueError("supported group types are cyclic, abelian, dihedral, and permutation")

    if len(elements) > 144:
        raise ValueError("Cayley tables are limited to groups of at most 144 elements")
    table = [[operation(a, b) for b in elements] for a in elements]
    identity = data["identity"]
    closed = all(result in elements for row in table for result in row)
    inverse_pairs = {}
    for a in elements:
        inverse_pairs[str(a)] = inverses[str(a)]
    inverse_correct = all(
        operation(a, inverse_pairs[str(a)]) == identity
        and operation(inverse_pairs[str(a)], a) == identity
        for a in elements
    )
    if group_type == "permutation":
        labels = [cycle_notation(element) for element in elements]
    else:
        labels = [str(element) for element in elements]

    return {
        "group_type": group_type,
        "name": data.get("notation", f"Z_{parameter}" if group_type == "cyclic" else f"D_{parameter}"),
        "elements": elements,
        "labels": labels,
        "element_orders": [data["orders"][str(element)] for element in elements],
        "element_inverses": [inverse_pairs[str(element)] for element in elements],
        "table": table,
        "identity": identity,
        "inverses": inverse_pairs,
        "orders": data["orders"],
        "order_distribution": data["order_distribution"],
        "closed": closed,
        "inverse_property": inverse_correct,
        "identity_property": all(operation(a, identity) == a and operation(identity, a) == a for a in elements),
        "operation_convention": "For permutations, entry (σ, τ) is σ ∘ τ: apply τ first, then σ." if group_type == "permutation" else None,
    }
