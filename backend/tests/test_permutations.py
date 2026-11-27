from itertools import permutations

import pytest

from math_engine.permutation_groups import (
    compose,
    inverse,
    parity,
    permutation_order,
)


def test_permutation_composition_has_identity_and_inverse():
    identity = [1, 2, 3]
    elements = [list(item) for item in permutations(identity)]

    for permutation in elements:
        assert compose(identity, permutation) == permutation
        assert compose(permutation, identity) == permutation
        assert compose(permutation, inverse(permutation)) == identity
        assert compose(inverse(permutation), permutation) == identity


def test_permutation_composition_is_associative():
    elements = [list(item) for item in permutations([1, 2, 3])]

    for left in elements:
        for middle in elements:
            for right in elements:
                assert compose(compose(left, middle), right) == compose(
                    left, compose(middle, right)
                )


def test_permutation_orders_and_parity():
    assert permutation_order([1, 2, 3]) == 1
    assert permutation_order([2, 3, 1]) == 3
    assert permutation_order([2, 1, 3]) == 2
    assert parity([1, 2, 3]) == {
        "even": True,
        "odd": False,
        "sign": 1,
        "inversions": 0,
    }
    assert parity([2, 1, 3]) == {
        "even": False,
        "odd": True,
        "sign": -1,
        "inversions": 1,
    }


@pytest.mark.parametrize(
    "permutation",
    [[1, 1], [1, 3], [0, 1], [1, 2, 4, 5]],
)
def test_inverse_rejects_invalid_permutations(permutation):
    with pytest.raises(ValueError):
        inverse(permutation)


def test_composition_rejects_permutations_of_different_degrees():
    with pytest.raises(ValueError):
        compose([1, 2, 3], [1, 2])
