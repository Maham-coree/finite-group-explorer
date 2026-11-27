from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health_and_cyclic_api():
    assert client.get("/api/health").json() == {"status": "ok"}
    response = client.get("/api/cyclic", params={"n": 12})
    assert response.status_code == 200
    data = response.json()
    assert data["generators"] == [1, 5, 7, 11]
    assert data["orders"]["4"] == 3
    assert client.get("/api/cyclic", params={"n": 361}).status_code == 422


def test_abelian_classify_product_and_compare_apis():
    classification = client.get("/api/abelian/classify", params={"n": 72})
    assert classification.status_code == 200
    assert classification.json()["count"] == 6

    product = client.post("/api/abelian/product", json={"factors": [2, 4]})
    assert product.status_code == 200
    assert product.json()["invariant_factors"] == [2, 4]
    assert product.json()["order"] == 8
    assert client.post("/api/abelian/product", json={"factors": []}).status_code == 422

    comparison = client.post("/api/abelian/compare", json={"left": [2, 2], "right": [4]})
    assert comparison.status_code == 200
    assert comparison.json()["same_order"] is True
    assert comparison.json()["isomorphic"] is False
    assert comparison.json()["left"]["elementary_divisors"] != comparison.json()["right"]["elementary_divisors"]


def test_permutation_analysis_composition_and_invalid_requests():
    analysis = client.post("/api/permutations/analyze", json={"permutation": [2, 3, 1]})
    assert analysis.status_code == 200
    assert analysis.json()["cycle_notation"] == "(1 2 3)"
    assert analysis.json()["order"] == 3

    composition = client.post(
        "/api/permutations/compose",
        json={"left": [2, 3, 1], "right": [1, 3, 2]},
    )
    assert composition.status_code == 200
    result = composition.json()
    assert result["result"]["permutation"] == [2, 1, 3]
    assert result["convention"] == "left ∘ right: apply right first, then left."
    assert result["steps"][1] == {"input": 2, "right_image": 3, "left_image": 1}
    assert client.post("/api/permutations/analyze", json={"permutation": [1, 1]}).status_code == 422
    assert client.post("/api/permutations/compose", json={"left": [1, 2], "right": [1]}).status_code == 422


def test_symmetric_examples_and_order_six_api():
    for n, count in ((3, 6), (4, 24), (5, 120)):
        response = client.get("/api/permutations/symmetric", params={"n": n})
        assert response.status_code == 200
        assert response.json()["count"] == count
    alternating = client.get("/api/permutations/symmetric", params={"n": 5, "alternating": True})
    assert alternating.json()["count"] == 60
    assert alternating.json()["expected_count"] == 60

    example = client.get("/api/permutations/order-six-example")
    assert example.status_code == 200
    data = example.json()
    assert data["order"] == data["lcm"] == 6
    assert data["cycle_lengths"] == [3, 2]
    assert data["parity"]["odd"] is True

    examples = client.get("/api/permutations/examples")
    assert examples.status_code == 200
    assert set(examples.json()["groups"]) == {"3", "4", "5"}
    assert examples.json()["groups"]["5"]["count"] == 120


def test_dihedral_api_and_invalid_parameters():
    response = client.get("/api/dihedral", params={"n": 6})
    assert response.status_code == 200
    assert response.json()["center"] == ["r0", "r3"]
    assert client.get("/api/dihedral", params={"n": 25}).status_code == 422
    operation = client.get("/api/dihedral/operation", params={"n": 6, "left": "s1", "right": "r1"})
    assert operation.json()["result"] == "s2"
    assert client.get("/api/dihedral/operation", params={"n": 6, "left": "invalid", "right": "r1"}).status_code == 422
    assert client.get("/api/dihedral/operation", params={"n": 6, "left": "r6", "right": "r1"}).status_code == 422
    action = client.get("/api/dihedral/vertex-action", params={"n": 6, "element": "s1"})
    assert action.status_code == 200
    assert action.json()["vertex_images"] == [5, 4, 3, 2, 1, 0]
    assert client.get("/api/dihedral/vertex-action", params={"n": 6, "element": "x1"}).status_code == 422


def test_cayley_permutation_tables_and_guards():
    for n, size in ((3, 6), (4, 24)):
        response = client.post("/api/cayley", json={"group_type": "permutation", "parameter": n})
        assert response.status_code == 200
        data = response.json()
        assert len(data["table"]) == size
        assert data["closed"] and data["identity_property"] and data["inverse_property"]
        assert "apply τ first" in data["operation_convention"]
        assert len(data["labels"]) == size
    assert client.post("/api/cayley", json={"group_type": "permutation", "parameter": 5}).status_code == 422
    assert client.post("/api/cayley", json={"group_type": "missing", "parameter": 3}).status_code == 422
    assert client.post("/api/cayley", json={"group_type": "abelian", "parameter": 200, "factors": [200]}).status_code == 422


def test_real_life_problem_api_calculates_generates_and_validates():
    details = client.get("/api/real-life-problem/details")
    assert details.status_code == 200
    assert details.json()["calculation"]["result"] == 60

    calculation = client.post("/api/real-life-problem/calculate", json={})
    assert calculation.status_code == 200
    assert calculation.json()["calculation_steps"][-1] == "= 60"

    generated = client.post("/api/real-life-problem/generate", json={})
    assert generated.status_code == 200
    data = generated.json()
    assert data["total_count"] == 60
    assert len(data["assignments"]) == 60
    assert data["verification"] == {
        "formula_count": 60,
        "generated_count": 60,
        "matches": True,
    }
    assert len({tuple(item["mapping"].values()) for item in data["assignments"]}) == 60

    custom = client.post(
        "/api/real-life-problem/calculate",
        json={"students": ["Noor", "Mina", "Zayd"], "roles": ["Host", "Speaker"]},
    )
    assert custom.status_code == 200
    assert custom.json()["result"] == 6
    assert client.post(
        "/api/real-life-problem/calculate",
        json={"students": ["Ali", "ali"], "roles": ["Introduction"]},
    ).status_code == 422
    assert client.post(
        "/api/real-life-problem/generate",
        json={"students": ["Only Student"], "roles": ["Intro", "Conclusion"]},
    ).status_code == 422
