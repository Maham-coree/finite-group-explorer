import pytest

from math_engine.dihedral_groups import dihedral_data, operate, vertex_action


@pytest.mark.parametrize("n", range(3, 6))
def test_dihedral_operation_is_closed_has_identity_and_inverses(n):
    data = dihedral_data(n)
    identity = data["identity"]

    assert data["order"] == 2 * n
    for element in data["elements"]:
        assert operate(n, identity, element) == element
        assert operate(n, element, identity) == element
        assert operate(n, element, data["inverses"][element]) == identity
        assert operate(n, data["inverses"][element], element) == identity
        for other in data["elements"]:
            assert operate(n, element, other) in data["elements"]


@pytest.mark.parametrize("n", range(3, 6))
def test_dihedral_operation_is_associative(n):
    elements = dihedral_data(n)["elements"]

    for left in elements:
        for middle in elements:
            for right in elements:
                assert operate(n, operate(n, left, middle), right) == operate(
                    n, left, operate(n, middle, right)
                )


def test_dihedral_element_orders_and_center():
    pentagon = dihedral_data(5)
    hexagon = dihedral_data(6)

    assert pentagon["orders"]["r0"] == 1
    assert pentagon["orders"]["r1"] == 5
    assert pentagon["orders"]["s3"] == 2
    assert pentagon["center"] == ["r0"]
    assert hexagon["center"] == ["r0", "r3"]


def test_dihedral_vertex_action_matches_composition():
    n = 5
    left, right = "r1", "s2"
    product = operate(n, left, right)
    left_action = vertex_action(n, left)
    right_action = vertex_action(n, right)

    assert vertex_action(n, product) == [left_action[right_action[v]] for v in range(n)]


@pytest.mark.parametrize("n", [2, 25])
def test_dihedral_data_rejects_invalid_polygon_sizes(n):
    with pytest.raises(ValueError):
        dihedral_data(n)


@pytest.mark.parametrize("element", ["x0", "r", "r5", "s-1", "r01"])
def test_dihedral_operations_reject_invalid_elements(element):
    with pytest.raises(ValueError):
        operate(5, element, "r0")
    with pytest.raises(ValueError):
        vertex_action(5, element)
