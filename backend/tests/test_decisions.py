"""TDD - Fase 1: Decision CRUD."""
import pytest
from fastapi import status


@pytest.fixture
def company(client):
    return client.post("/companies", json={"name": "Test Corp"}).json()


@pytest.fixture
def application(client, company):
    return client.post(
        "/applications",
        json={"company_id": company["id"], "job_title": "Dev"},
    ).json()


@pytest.fixture
def decision_payload(application):
    return {
        "application_id": application["id"],
        "outcome": "rejected",
        "reasons": "Salary mismatch",
    }


def test_create_decision_returns_201(client, decision_payload):
    resp = client.post("/decisions", json=decision_payload)
    assert resp.status_code == status.HTTP_201_CREATED


def test_create_decision_returns_expected_fields(client, decision_payload):
    data = client.post("/decisions", json=decision_payload).json()
    assert data["outcome"] == "rejected"
    assert data["reasons"] == "Salary mismatch"
    assert "id" in data


def test_create_decision_invalid_application_returns_404(client):
    resp = client.post("/decisions", json={"application_id": 9999, "outcome": "accepted"})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_create_decision_duplicate_application_returns_409(client, decision_payload):
    client.post("/decisions", json=decision_payload)
    resp = client.post("/decisions", json=decision_payload)
    assert resp.status_code == status.HTTP_409_CONFLICT


def test_create_decision_invalid_outcome_returns_422(client, application):
    resp = client.post(
        "/decisions",
        json={"application_id": application["id"], "outcome": "maybe"},
    )
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_get_decision_returns_200(client, decision_payload):
    created = client.post("/decisions", json=decision_payload).json()
    resp = client.get(f"/decisions/{created['id']}")
    assert resp.status_code == status.HTTP_200_OK


def test_get_decision_not_found_returns_404(client):
    resp = client.get("/decisions/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_update_decision_returns_200(client, decision_payload):
    created = client.post("/decisions", json=decision_payload).json()
    resp = client.put(f"/decisions/{created['id']}", json={"feedback": "Good process, wrong fit"})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["feedback"] == "Good process, wrong fit"


def test_delete_decision_returns_204(client, decision_payload):
    created = client.post("/decisions", json=decision_payload).json()
    resp = client.delete(f"/decisions/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT
