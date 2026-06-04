"""
TDD - Fase 1: Application CRUD.

RED  → pytest antes de implementar → fallas esperadas
GREEN → model + schema + crud + route + migración → verde
"""
import pytest
from fastapi import status


@pytest.fixture
def company(client):
    """Empresa de prueba reutilizable en todos los tests de Application."""
    return client.post("/companies", json={"name": "Test Corp"}).json()


@pytest.fixture
def app_payload(company):
    return {
        "company_id": company["id"],
        "job_title": "Senior Backend Engineer",
        "tech_stack": ["Python", "FastAPI", "PostgreSQL"],
    }


# --- CREATE ---

def test_create_application_returns_201(client, app_payload):
    resp = client.post("/applications", json=app_payload)
    assert resp.status_code == status.HTTP_201_CREATED


def test_create_application_returns_expected_fields(client, app_payload):
    data = client.post("/applications", json=app_payload).json()
    assert data["job_title"] == "Senior Backend Engineer"
    assert data["tech_stack"] == ["Python", "FastAPI", "PostgreSQL"]
    assert data["status"] == "wishlist"  # default
    assert "id" in data
    assert "created_at" in data


def test_create_application_default_status_is_wishlist(client, app_payload):
    data = client.post("/applications", json=app_payload).json()
    assert data["status"] == "wishlist"


def test_create_application_missing_job_title_returns_422(client, company):
    resp = client.post("/applications", json={"company_id": company["id"]})
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_create_application_invalid_company_returns_404(client):
    resp = client.post("/applications", json={"company_id": 9999, "job_title": "Dev"})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_create_application_invalid_status_returns_422(client, company):
    payload = {"company_id": company["id"], "job_title": "Dev", "status": "invalid_status"}
    resp = client.post("/applications", json=payload)
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


# --- LIST ---

def test_list_applications_empty(client):
    resp = client.get("/applications")
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json() == []


def test_list_applications_returns_all(client, app_payload, company):
    client.post("/applications", json=app_payload)
    client.post("/applications", json={**app_payload, "job_title": "Frontend Dev"})
    resp = client.get("/applications")
    assert resp.status_code == status.HTTP_200_OK
    assert len(resp.json()) == 2


def test_list_applications_filter_by_status(client, app_payload):
    client.post("/applications", json=app_payload)
    client.post("/applications", json={**app_payload, "job_title": "Dev 2", "status": "applied"})
    resp = client.get("/applications?status=applied")
    assert resp.status_code == status.HTTP_200_OK
    results = resp.json()
    assert len(results) == 1
    assert results[0]["status"] == "applied"


def test_list_applications_pagination(client, app_payload):
    for i in range(5):
        client.post("/applications", json={**app_payload, "job_title": f"Role {i}"})
    resp = client.get("/applications?skip=2&limit=2")
    assert len(resp.json()) == 2


# --- GET ---

def test_get_application_returns_200(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    resp = client.get(f"/applications/{created['id']}")
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["job_title"] == "Senior Backend Engineer"


def test_get_application_not_found_returns_404(client):
    resp = client.get("/applications/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


# --- UPDATE ---

def test_update_application_returns_200(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    resp = client.put(
        f"/applications/{created['id']}",
        json={"job_title": "Staff Engineer", "salary_expectation": 120000},
    )
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["job_title"] == "Staff Engineer"
    assert resp.json()["salary_expectation"] == 120000


def test_update_application_partial_fields(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    resp = client.put(f"/applications/{created['id']}", json={"job_title": "Updated Title"})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["job_title"] == "Updated Title"
    assert resp.json()["company_id"] == app_payload["company_id"]  # unchanged


def test_update_application_not_found_returns_404(client):
    resp = client.put("/applications/9999", json={"job_title": "Nope"})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


# --- STATUS PATCH ---

def test_patch_status_returns_200(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    resp = client.patch(
        f"/applications/{created['id']}/status",
        json={"status": "applied"},
    )
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["status"] == "applied"


def test_patch_status_invalid_value_returns_422(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    resp = client.patch(
        f"/applications/{created['id']}/status",
        json={"status": "not_a_status"},
    )
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_patch_status_not_found_returns_404(client):
    resp = client.patch("/applications/9999/status", json={"status": "applied"})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


# --- DELETE ---

def test_delete_application_returns_204(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    resp = client.delete(f"/applications/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT


def test_delete_application_is_gone_after_delete(client, app_payload):
    created = client.post("/applications", json=app_payload).json()
    client.delete(f"/applications/{created['id']}")
    resp = client.get(f"/applications/{created['id']}")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_delete_application_not_found_returns_404(client):
    resp = client.delete("/applications/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND
