"""TDD - Fase 1: Interaction CRUD."""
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
def interaction_payload(application):
    return {
        "application_id": application["id"],
        "type": "email",
        "date": "2026-06-16",
        "subject": "Application received",
    }


def test_create_interaction_returns_201(client, interaction_payload):
    resp = client.post("/interactions", json=interaction_payload)
    assert resp.status_code == status.HTTP_201_CREATED


def test_create_interaction_returns_expected_fields(client, interaction_payload):
    data = client.post("/interactions", json=interaction_payload).json()
    assert data["type"] == "email"
    assert data["subject"] == "Application received"
    assert "id" in data


def test_create_interaction_missing_required_returns_422(client, application):
    resp = client.post("/interactions", json={"application_id": application["id"]})
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_create_interaction_invalid_application_returns_404(client):
    resp = client.post(
        "/interactions",
        json={"application_id": 9999, "type": "email", "date": "2026-06-16"},
    )
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_list_interactions_by_application(client, interaction_payload, application):
    client.post("/interactions", json=interaction_payload)
    client.post("/interactions", json={**interaction_payload, "type": "call"})
    resp = client.get(f"/interactions?application_id={application['id']}")
    assert resp.status_code == status.HTTP_200_OK
    assert len(resp.json()) == 2


def test_get_interaction_returns_200(client, interaction_payload):
    created = client.post("/interactions", json=interaction_payload).json()
    resp = client.get(f"/interactions/{created['id']}")
    assert resp.status_code == status.HTTP_200_OK


def test_get_interaction_not_found_returns_404(client):
    resp = client.get("/interactions/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_update_interaction_returns_200(client, interaction_payload):
    created = client.post("/interactions", json=interaction_payload).json()
    resp = client.put(f"/interactions/{created['id']}", json={"notes": "Follow up needed"})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["notes"] == "Follow up needed"


def test_delete_interaction_returns_204(client, interaction_payload):
    created = client.post("/interactions", json=interaction_payload).json()
    resp = client.delete(f"/interactions/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT


def test_delete_interaction_not_found_returns_404(client):
    resp = client.delete("/interactions/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND
