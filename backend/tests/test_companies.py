"""
TDD - Fase 1: Company CRUD.

RED  → correr pytest antes de implementar → fallas esperadas
GREEN → model + schema + crud + route + migración → todo verde
"""
from fastapi import status


# --- CREATE ---

def test_create_company_returns_201(client):
    resp = client.post("/companies", json={"name": "Acme Corp"})
    assert resp.status_code == status.HTTP_201_CREATED


def test_create_company_returns_expected_fields(client):
    payload = {"name": "Acme Corp", "industry": "Tech", "location": "San Francisco"}
    data = client.post("/companies", json=payload).json()
    assert data["name"] == "Acme Corp"
    assert data["industry"] == "Tech"
    assert data["location"] == "San Francisco"
    assert "id" in data
    assert "created_at" in data


def test_create_company_missing_name_returns_422(client):
    resp = client.post("/companies", json={"location": "NY"})
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_create_company_duplicate_name_returns_409(client):
    client.post("/companies", json={"name": "Dupe Corp"})
    resp = client.post("/companies", json={"name": "Dupe Corp"})
    assert resp.status_code == status.HTTP_409_CONFLICT


# --- LIST ---

def test_list_companies_empty(client):
    resp = client.get("/companies")
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json() == []


def test_list_companies_returns_all(client):
    client.post("/companies", json={"name": "Alpha"})
    client.post("/companies", json={"name": "Beta"})
    resp = client.get("/companies")
    assert resp.status_code == status.HTTP_200_OK
    assert len(resp.json()) == 2


def test_list_companies_pagination(client):
    for i in range(5):
        client.post("/companies", json={"name": f"Co{i}"})
    resp = client.get("/companies?skip=2&limit=2")
    assert len(resp.json()) == 2


# --- GET ---

def test_get_company_returns_200(client):
    created = client.post("/companies", json={"name": "Gamma"}).json()
    resp = client.get(f"/companies/{created['id']}")
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["name"] == "Gamma"


def test_get_company_not_found_returns_404(client):
    resp = client.get("/companies/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


# --- UPDATE ---

def test_update_company_returns_200(client):
    created = client.post("/companies", json={"name": "Delta", "location": "NYC"}).json()
    resp = client.put(f"/companies/{created['id']}", json={"name": "Delta v2", "location": "LA"})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["name"] == "Delta v2"
    assert resp.json()["location"] == "LA"


def test_update_company_partial_fields(client):
    created = client.post("/companies", json={"name": "Epsilon", "industry": "Finance"}).json()
    resp = client.put(f"/companies/{created['id']}", json={"industry": "Fintech"})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["industry"] == "Fintech"
    assert resp.json()["name"] == "Epsilon"  # unchanged


def test_update_company_not_found_returns_404(client):
    resp = client.put("/companies/9999", json={"name": "Nope"})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


# --- DELETE ---

def test_delete_company_returns_204(client):
    created = client.post("/companies", json={"name": "ToDelete"}).json()
    resp = client.delete(f"/companies/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT


def test_delete_company_is_gone_after_delete(client):
    created = client.post("/companies", json={"name": "Gone"}).json()
    client.delete(f"/companies/{created['id']}")
    resp = client.get(f"/companies/{created['id']}")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_delete_company_not_found_returns_404(client):
    resp = client.delete("/companies/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND
