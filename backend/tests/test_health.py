"""
TDD - Fase 0: test de humo para el endpoint /health.

RED  → correr pytest antes de crear main.py (falla: ImportError / 404)
GREEN → main.py con GET /health existe → pasa
"""


def test_health_returns_200(client):
    response = client.get("/health")
    assert response.status_code == 200


def test_health_returns_ok_status(client):
    response = client.get("/health")
    assert response.json() == {"status": "ok"}
