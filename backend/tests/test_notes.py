"""TDD - Fase 1: Note CRUD."""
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


def test_create_note_returns_201(client, application):
    resp = client.post(
        "/notes",
        json={"application_id": application["id"], "content": "Great culture fit"},
    )
    assert resp.status_code == status.HTTP_201_CREATED
    data = resp.json()
    assert data["content"] == "Great culture fit"
    assert "id" in data
    assert "created_at" in data


def test_create_note_missing_content_returns_422(client, application):
    resp = client.post("/notes", json={"application_id": application["id"]})
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_create_note_invalid_application_returns_404(client):
    resp = client.post("/notes", json={"application_id": 9999, "content": "Note"})
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_list_notes_by_application(client, application):
    for i in range(3):
        client.post(
            "/notes",
            json={"application_id": application["id"], "content": f"Note {i}"},
        )
    resp = client.get(f"/notes?application_id={application['id']}")
    assert resp.status_code == status.HTTP_200_OK
    assert len(resp.json()) == 3


def test_get_note_returns_200(client, application):
    created = client.post(
        "/notes",
        json={"application_id": application["id"], "content": "Some note"},
    ).json()
    resp = client.get(f"/notes/{created['id']}")
    assert resp.status_code == status.HTTP_200_OK


def test_get_note_not_found_returns_404(client):
    resp = client.get("/notes/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND


def test_update_note_returns_200(client, application):
    created = client.post(
        "/notes",
        json={"application_id": application["id"], "content": "Original"},
    ).json()
    resp = client.put(f"/notes/{created['id']}", json={"content": "Updated"})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["content"] == "Updated"


def test_delete_note_returns_204(client, application):
    created = client.post(
        "/notes",
        json={"application_id": application["id"], "content": "Delete me"},
    ).json()
    resp = client.delete(f"/notes/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT


def test_delete_note_not_found_returns_404(client):
    resp = client.delete("/notes/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND
