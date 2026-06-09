"""TDD - Fase 1: Reminder CRUD."""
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


def test_create_reminder_linked_to_application(client, application):
    resp = client.post(
        "/reminders",
        json={
            "application_id": application["id"],
            "due_date": "2026-07-01",
            "description": "Send follow-up email",
        },
    )
    assert resp.status_code == status.HTTP_201_CREATED
    data = resp.json()
    assert data["description"] == "Send follow-up email"
    assert data["done"] is False


def test_create_reminder_standalone(client):
    resp = client.post(
        "/reminders",
        json={"due_date": "2026-07-01", "description": "General reminder"},
    )
    assert resp.status_code == status.HTTP_201_CREATED
    assert resp.json()["application_id"] is None


def test_create_reminder_missing_required_returns_422(client):
    resp = client.post("/reminders", json={"application_id": None})
    assert resp.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


def test_list_reminders_returns_all(client, application):
    client.post("/reminders", json={"due_date": "2026-07-01", "description": "A"})
    client.post("/reminders", json={"due_date": "2026-07-02", "description": "B"})
    resp = client.get("/reminders")
    assert resp.status_code == status.HTTP_200_OK
    assert len(resp.json()) == 2


def test_list_reminders_filter_done(client):
    client.post("/reminders", json={"due_date": "2026-07-01", "description": "Pending"})
    created = client.post(
        "/reminders", json={"due_date": "2026-07-02", "description": "Done"}
    ).json()
    client.put(f"/reminders/{created['id']}", json={"done": True})
    resp = client.get("/reminders?done=false")
    assert len(resp.json()) == 1
    assert resp.json()[0]["done"] is False


def test_list_reminders_filter_by_application(client, application):
    client.post(
        "/reminders",
        json={
            "application_id": application["id"],
            "due_date": "2026-07-01",
            "description": "Linked",
        },
    )
    client.post("/reminders", json={"due_date": "2026-07-02", "description": "Standalone"})
    resp = client.get(f"/reminders?application_id={application['id']}")
    assert len(resp.json()) == 1


def test_update_reminder_mark_done(client):
    created = client.post(
        "/reminders", json={"due_date": "2026-07-01", "description": "Do this"}
    ).json()
    resp = client.put(f"/reminders/{created['id']}", json={"done": True})
    assert resp.status_code == status.HTTP_200_OK
    assert resp.json()["done"] is True


def test_delete_reminder_returns_204(client):
    created = client.post(
        "/reminders", json={"due_date": "2026-07-01", "description": "Delete me"}
    ).json()
    resp = client.delete(f"/reminders/{created['id']}")
    assert resp.status_code == status.HTTP_204_NO_CONTENT


def test_delete_reminder_not_found_returns_404(client):
    resp = client.delete("/reminders/9999")
    assert resp.status_code == status.HTTP_404_NOT_FOUND
