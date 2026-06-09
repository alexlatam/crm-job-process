"""TDD - Fase 3: Stats endpoint."""
import pytest
from fastapi import status


@pytest.fixture
def seeded(client):
    """Seed minimal data: 1 company, 3 applications, 1 overdue reminder."""
    co = client.post("/companies", json={"name": "Seed Corp"}).json()
    for s in ["applied", "interview", "offer"]:
        client.post("/applications", json={"company_id": co["id"], "job_title": f"Role {s}", "status": s})
    client.post("/reminders", json={"due_date": "2020-01-01", "description": "Overdue"})
    client.post("/reminders", json={"due_date": "2099-12-31", "description": "Future"})


def test_stats_returns_200(client):
    resp = client.get("/stats")
    assert resp.status_code == status.HTTP_200_OK


def test_stats_has_expected_fields(client):
    data = client.get("/stats").json()
    assert "total_applications" in data
    assert "by_status" in data
    assert "upcoming_reminders" in data
    assert "overdue_reminders" in data


def test_stats_by_status_has_all_statuses(client):
    data = client.get("/stats").json()
    expected = {"wishlist", "applied", "screening", "interview", "offer", "rejected", "accepted", "withdrawn"}
    assert set(data["by_status"].keys()) == expected


def test_stats_counts_applications(client, seeded):
    data = client.get("/stats").json()
    assert data["total_applications"] == 3
    assert data["by_status"]["applied"] == 1
    assert data["by_status"]["interview"] == 1
    assert data["by_status"]["offer"] == 1


def test_stats_counts_overdue_reminders(client, seeded):
    data = client.get("/stats").json()
    assert data["overdue_reminders"] >= 1


def test_stats_zero_when_empty(client):
    data = client.get("/stats").json()
    assert data["total_applications"] == 0
    assert all(v == 0 for v in data["by_status"].values())
    assert data["overdue_reminders"] == 0
