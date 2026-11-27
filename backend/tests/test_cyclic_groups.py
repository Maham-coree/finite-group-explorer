import pytest

from math_engine.cyclic_groups import cyclic_data, modular_add, totient


def test_cyclic_data_reports_identity_inverses_orders_and_generators():
    data = cyclic_data(12)

    assert data["elements"] == list(range(12))
    assert data["identity"] == 0
    assert data["inverse"]["5"] == 7
    assert data["orders"]["4"] == 3
    assert data["generators"] == [1, 5, 7, 11]
    assert data["totient"] == data["generator_count"] == 4
    assert data["is_cyclic"] is True


@pytest.mark.parametrize(("n", "expected"), [(1, 1), (2, 1), (8, 4), (12, 4), (36, 12)])
def test_totient_values(n, expected):
    assert totient(n) == expected


@pytest.mark.parametrize("n", range(1, 8))
def test_modular_addition_obeys_group_operation_properties(n):
    elements = range(n)
    for a in elements:
        assert modular_add(n, 0, a) == a
        assert modular_add(n, a, 0) == a
        assert modular_add(n, a, -a) == 0
        for b in elements:
            result = modular_add(n, a, b)
            assert result in elements
            for c in elements:
                assert modular_add(n, result, c) == modular_add(n, a, modular_add(n, b, c))


@pytest.mark.parametrize(
    ("operation", "args"),
    [
        (cyclic_data, (0,)),
        (cyclic_data, (361,)),
        (totient, (0,)),
        (modular_add, (0, 1, 2)),
    ],
)
def test_cyclic_functions_reject_invalid_inputs(operation, args):
    with pytest.raises(ValueError):
        operation(*args)
