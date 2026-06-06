"""TDD - Fase 1: Offer CRUD."""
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
def offer_payload(application):
    return {
        "application_id": application["id"],
        "base_salary": 90000,
        "currency": "USD",
    }


def test_create_offer_returns_201(client, offer_payload):
    resp = client.post("/offers", json=offer_payload)
    assert resp.status_code == status.HTTP_201_CREATED


def test_create_offer_returns_expected_fields(client, offer_payload):
    data = client.post("/offers", json=offer_payload).json()
    assert data["base_salary"] == 90000
    assert data["currency"] == "USD"
    assert "id" in data


def test_create_offer_invalid_application_returns_404(client):
    resp = client.post("/offers", json={"application_id": 9999, "base_salary": 100})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_create_offer_duplicate_application_returns_409(client, offer_payload):
    client.post("/offers", json=offer_payload)
    resp = client.post("/offers", json=offer_payload)
    assert resp.status_code == status.HTTP_409_CONFLICT


def test_get_offer_by_application(client, offer_payload, application):
    client.post("/offers", json=offer_payload)
    resp = client.get(f"/offers?application_id={application['id']}")
    assert resp.status_code == status.HTTP_200_OK
    assert len(resp.json()) == 1


def test_get_offer_returns_200(client, offer_payload):
    created = client.post("/offers", json=offer_payload).json()
    resp = client.get(f"/offers/{created['id']}")
    assert resp.status_code == status.HTTP_200_OK


def test_get_offer_not_found_returns_404(client):
    resp = client.get("/offers/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_update_offer_returns_200(client, offer_payload):
    created = client.post("/offers", json=offer_payload).json()
    resp = client.put(f"/offers/{created['id']}", json={"base_salary": 100000, "bonus": 10000})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["base_salary"] == 100000
    assert resp.json()["bonus"] == 10000


def test_delete_offer_returns_204(client, offer_payload):
    created = client.post("/offers", json=offer_payload).json()
    resp = client.delete(f"/offers/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT
