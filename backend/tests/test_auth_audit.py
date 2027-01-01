from pathlib import Path
import sys
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.db import init_db  # noqa: E402


def test_open_audit_log_and_export():
    init_db()
    client = TestClient(app)

    logs = client.get("/audit")
    assert logs.status_code == 200
    assert isinstance(logs.json(), list)

    csv_resp = client.get("/audit/export?format=csv")
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    assert "created_at,actor,action,target,details" in csv_resp.text

    json_resp = client.get("/audit/export?format=json")
    assert json_resp.status_code == 200
    assert "application/json" in json_resp.headers["content-type"]
    assert isinstance(json_resp.json(), list)
