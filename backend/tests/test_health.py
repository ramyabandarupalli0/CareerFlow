"""Phase 1 smoke tests for root and health endpoints."""

from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_read_root() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["name"] == "CareerFlow API"
    assert payload["status"] == "operational"
    assert payload["documentation"]["swagger_ui"] == "/docs"


def test_health_check() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert payload["service"] == "CareerFlow API"


def test_database_health_check_success() -> None:
    mock_result = {
        "connected": True,
        "database": "careerflow_db",
        "host": "127.0.0.1",
        "port": 3306,
        "server_version": "8.0.40",
        "latency_ms": 1.25,
    }
    with patch("app.routers.health.check_database_connection", return_value=mock_result):
        response = client.get("/api/health/db")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert payload["database"] == "careerflow_db"


def test_database_health_check_unavailable() -> None:
    mock_result = {
        "connected": False,
        "database": "careerflow_db",
        "host": "127.0.0.1",
        "port": 3306,
        "latency_ms": 2.1,
        "error": "OperationalError",
    }
    with patch("app.routers.health.check_database_connection", return_value=mock_result):
        response = client.get("/api/health/db")
    assert response.status_code == 503
    payload = response.json()
    assert payload["status"] == "unhealthy"
