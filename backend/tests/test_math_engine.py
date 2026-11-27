import pytest
from math import prod

from math_engine.cyclic_groups import cyclic_data, modular_add, totient
from math_engine.abelian_groups import (
    canonical_abelian_decomposition, compare_groups, direct_product, finite_abelian_types,
)
from math_engine.permutation_groups import (
    compose, composition_steps, cycle_decomposition, cycle_notation, cycle_type,
    inverse, permutation_data, permutation_order, symmetric_data,
)
from math_engine.dihedral_groups import dihedral_data, operate, vertex_action
from math_engine.group_tables import cayley_table
from math_engine.presentation_arrangements import (
    DEFAULT_ROLES,
    DEFAULT_STUDENTS,
    all_assignments_unique,
    calculation_details,
    compare_formula_and_generated,
    count_arrangements,
    factorial,
    format_assignments,
    generate_assignments,
    n_permutations_r,
    validate_assignment,
)


def test_cyclic_data_and_modular_operation():
    data = cyclic_data(12)
    assert data["identity"] == 0
    assert data["orders"]["4"] == 3
    assert data["generators"] == [1, 5, 7, 11]
    assert totient(12) == 4
    assert modular_add(12, 9, 5) == 2


@pytest.mark.parametrize(("n", "expected"), [(1, 1), (2, 1), (8, 4), (12, 4), (36, 12)])
def test_euler_totient_values(n, expected):
    assert totient(n) == expected


def test_invalid_cyclic_inputs():
    with pytest.raises(ValueError):
        cyclic_data(0)
    with pytest.raises(ValueError):
        cyclic_data(361)
    with pytest.raises(ValueError):
        totient(0)


def test_abelian_classification_72_has_all_six_types():
    types = finite_abelian_types(72)
    assert len(types) == 6
    assert {tuple(item["invariant_factors"]) for item in types} == {
        (72,), (2, 36), (3, 24), (6, 12), (2, 2, 18), (2, 6, 6),
    }
    assert all(
        prod(item["invariant_factors"]) == 72
        for item in types
    )


def test_abelian_decompositions():
    invariant, elementary = canonical_abelian_decomposition([2, 4])
    assert invariant == [2, 4]
    assert elementary == [4, 2]
    invariant, elementary = canonical_abelian_decomposition([3, 6])
    assert invariant == [3, 6]
    assert elementary == [3, 3, 2]
    assert canonical_abelian_decomposition([1, 6])[0] == [6]


def test_direct_product_elements_orders_and_inverses():
    data = direct_product([2, 4])
    assert data["order"] == 8
    assert data["orders"]["(1, 1)"] == 4
    assert data["identity"] == (0, 0)
    assert data["inverses"]["(1, 3)"] == (1, 1)


def test_abelian_isomorphism_is_based_on_canonical_structure():
    equivalent = compare_groups([1, 6], [2, 3])
    assert equivalent["same_order"] is True
    assert equivalent["isomorphic"] is True
    assert equivalent["left"]["invariant_factors"] == [6]
    assert equivalent["right"]["invariant_factors"] == [6]
    different = compare_groups([2, 2], [4])
    assert different["same_order"] is True
    assert different["same_order_distribution"] is False
    assert different["isomorphic"] is False
    assert different["left"]["elementary_divisors"] != different["right"]["elementary_divisors"]
    same = compare_groups([1, 6], [2, 3])
    assert same["left"]["order_distribution"] == same["right"]["order_distribution"]
    assert same["isomorphic"] is True


def test_direct_product_size_limits():
    with pytest.raises(ValueError):
        direct_product([])
    with pytest.raises(ValueError):
        direct_product([100, 100])
    with pytest.raises(ValueError):
        finite_abelian_types(10001)


def test_permutation_composition_convention_and_steps():
    sigma = [2, 3, 1]
    tau = [1, 3, 2]
    result = compose(sigma, tau)
    assert result == [2, 1, 3]
    assert composition_steps(sigma, tau) == [
        {"input": 1, "right_image": 1, "left_image": 2},
        {"input": 2, "right_image": 3, "left_image": 1},
        {"input": 3, "right_image": 2, "left_image": 3},
    ]
    assert compose(result, inverse(tau)) == sigma


def test_permutation_identity_inverse_and_invalid_inputs():
    identity = [1, 2, 3, 4]
    p = [2, 1, 4, 3]
    assert compose(identity, p) == p
    assert compose(p, identity) == p
    assert compose(p, inverse(p)) == identity
    with pytest.raises(ValueError):
        inverse([1, 1])
    with pytest.raises(ValueError):
        compose([1, 2, 3], [1, 2])


def test_cycle_decomposition_order_and_parity():
    p = [2, 3, 1, 5, 4]
    assert cycle_decomposition(p) == [[1, 2, 3], [4, 5]]
    assert cycle_notation(p) == "(1 2 3)(4 5)"
    assert cycle_type(p) == [3, 2]
    assert permutation_order(p) == 6
    assert permutation_data(p)["parity"] == {
        "even": False, "odd": True, "sign": -1, "inversions": 3,
    }
    assert cycle_notation([1, 2, 3]) == "e"


@pytest.mark.parametrize(("n", "s_count", "a_count"), [(3, 6, 3), (4, 24, 12), (5, 120, 60)])
def test_symmetric_and_alternating_group_counts(n, s_count, a_count):
    symmetric = symmetric_data(n)
    alternating = symmetric_data(n, alternating=True)
    assert symmetric["count"] == s_count
    assert alternating["count"] == a_count
    assert sum(item["parity"]["even"] for item in symmetric["elements"]) == a_count
    assert sum(item["parity"]["odd"] for item in symmetric["elements"]) == a_count


def test_s4_cycle_type_summaries_and_order_six_example():
    data = symmetric_data(4)
    distribution = {}
    for item in data["elements"]:
        key = tuple(item["cycle_type"])
        distribution[key] = distribution.get(key, 0) + 1
    assert distribution == {
        (1, 1, 1, 1): 1,
        (2, 1, 1): 6,
        (2, 2): 3,
        (3, 1): 8,
        (4,): 6,
    }
    example = next(
        item for item in symmetric_data(5)["elements"]
        if item["order"] == 6 and item["cycle_notation"] == "(1 2 3)(4 5)"
    )
    assert example["cycle_type"] == [3, 2]
    assert example["cycle_notation"] == "(1 2 3)(4 5)"
    assert example["parity"]["odd"] is True


def test_dihedral_operations_relations_orders_and_centers():
    data = dihedral_data(6)
    assert data["order"] == 12
    assert operate(6, "s1", "r1") == "s2"
    assert operate(6, "r1", "s1") == "s0"
    assert operate(6, "s1", "s1") == "r0"
    assert operate(6, operate(6, "s0", "r1"), "s0") == "r5"
    assert data["center"] == ["r0", "r3"]
    assert dihedral_data(5)["center"] == ["r0"]
    assert data["orders"]["s3"] == 2
    with pytest.raises(ValueError):
        dihedral_data(25)
    for invalid in ("x0", "r", "r6", "s-1", "r01"):
        with pytest.raises(ValueError):
            operate(6, invalid, "r0")
    with pytest.raises(ValueError):
        operate(25, "r0", "r0")


def test_dihedral_vertex_action_is_consistent_with_group_operation():
    for n in range(3, 9):
        elements = [f"r{k}" for k in range(n)] + [f"s{k}" for k in range(n)]
        for element in elements:
            action = vertex_action(n, element)
            assert sorted(action) == list(range(n))
        for left in elements:
            for right in elements:
                product = operate(n, left, right)
                left_action = vertex_action(n, left)
                right_action = vertex_action(n, right)
                product_action = vertex_action(n, product)
                assert product_action == [left_action[right_action[v]] for v in range(n)]


@pytest.mark.parametrize(("group_type", "parameter", "factors", "size"), [
    ("cyclic", 6, None, 6),
    ("abelian", 8, [2, 4], 8),
    ("dihedral", 3, None, 6),
    ("permutation", 3, None, 6),
    ("permutation", 4, None, 24),
])
def test_cayley_table_group_properties(group_type, parameter, factors, size):
    table = cayley_table(group_type, parameter, factors)
    assert len(table["elements"]) == size
    assert len(table["table"]) == size
    assert all(len(row) == size for row in table["table"])
    assert table["closed"] is True
    assert table["identity_property"] is True
    assert table["inverse_property"] is True


def test_permutation_cayley_products_and_readable_labels():
    table = cayley_table("permutation", 3)
    identity_index = table["elements"].index([1, 2, 3])
    assert table["labels"][identity_index] == "e"
    left = [2, 3, 1]
    right = [1, 3, 2]
    i = table["elements"].index(left)
    j = table["elements"].index(right)
    assert table["table"][i][j] == compose(left, right)
    assert "apply τ first" in table["operation_convention"]


def test_s4_cayley_entries_match_permutation_composition():
    table = cayley_table("permutation", 4)
    for row_index, left in enumerate(table["elements"]):
        for column_index, right in enumerate(table["elements"]):
            assert table["table"][row_index][column_index] == compose(left, right)


def test_cayley_table_size_and_type_limits():
    with pytest.raises(ValueError):
        cayley_table("permutation", 5)
    with pytest.raises(ValueError):
        cayley_table("abelian", 150, [150])


def test_default_presentation_assignments_are_all_valid_unique_and_match_formula():
    assignments = generate_assignments()
    assert count_arrangements() == 60
    assert len(assignments) == 60
    assert all(len(item) == 3 for item in assignments)
    assert all(validate_assignment(item, DEFAULT_STUDENTS, DEFAULT_ROLES) for item in assignments)
    assert all_assignments_unique(assignments)
    assert compare_formula_and_generated() == {
        "formula_count": 60,
        "generated_count": 60,
        "matches": True,
    }
    assert len(format_assignments(assignments).splitlines()) == 60


def test_custom_presentation_names_and_calculation_details():
    students = ["Noor", "Ibrahim", "Mina", "Zayd"]
    roles = ["Speaker", "Timekeeper"]
    assignments = generate_assignments(students, roles)
    assert count_arrangements(students, roles) == 12
    assert len(assignments) == 12
    assert calculation_details(students, roles)["calculation_steps"] == [
        "4P2 = 4! / (4-2)!",
        "= 4! / 2!",
        "= 24 / 2",
        "= 12",
    ]


@pytest.mark.parametrize(
    ("students", "roles"),
    [
        ([], ["Introduction"]),
        (["Ali", "ali"], ["Introduction"]),
        (["Ali"], ["Introduction", "Conclusion"]),
        (["Ali"], ["", "Conclusion"]),
        (["Ali"], ["Introduction", "introduction"]),
    ],
)
def test_invalid_presentation_inputs_are_rejected(students, roles):
    with pytest.raises(ValueError):
        generate_assignments(students, roles)


def test_factorial_and_npr_reject_invalid_values():
    assert factorial(0) == 1
    assert factorial(5) == 120
    assert n_permutations_r(5, 3) == 60
    with pytest.raises(ValueError):
        factorial(-1)
    with pytest.raises(ValueError):
        n_permutations_r(3, 4)
