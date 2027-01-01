from pathlib import Path
import sys
import uuid
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.db import init_db, SessionLocal  # noqa: E402
from app.models import User  # noqa: E402


def test_auth_rbac_and_audit_export():
    init_db()
    client = TestClient(app)

    # Ensure unique test emails so tests are re-runnable
    suffix = uuid.uuid4().hex[:8]
    db = SessionLocal()
    existing_count = db.query(User).count()
    db.close()

    # 1. Register first account (if DB has 0 users, becomes admin; else promote explicitly for test isolation)
    admin_email = f"admin_{suffix}@contractlens.example"
    r1 = client.post("/auth/register", json={
        "email": admin_email,
        "full_name": "Admin User",
        "password": "password123",
    })
    assert r1.status_code == 201, r1.text
    admin_token = r1.json()["access_token"]
    admin_id = r1.json()["user"]["id"]
    if existing_count == 0:
        assert r1.json()["user"]["role"] == "admin"
    else:
        db = SessionLocal()
        u = db.query(User).filter(User.id == admin_id).first()
        u.role = "admin"
        db.commit()
        db.close()

    # 2. Register second account -> editor by default
    member_email = f"member_{suffix}@contractlens.example"
    r2 = client.post("/auth/register", json={
        "email": member_email,
        "full_name": "Member User",
        "password": "password123",
    })
    assert r2.status_code == 201, r2.text
    member_id = r2.json()["user"]["id"]
    assert r2.json()["user"]["role"] == "editor"

    # 3. Wrong password must fail with 401
    bad_login = client.post("/auth/login", json={"email": admin_email, "password": "wrongpassword"})
    assert bad_login.status_code == 401

    # 4. Login works & /auth/me returns user
    login = client.post("/auth/login", json={"email": admin_email, "password": "password123"})
    assert login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    me = client.get("/auth/me", headers=admin_headers)
    assert me.status_code == 200
    assert me.json()["email"] == admin_email

    # 5. Non-admin cannot list/update user roles (403)
    member_headers = {"Authorization": f"Bearer {r2.json()['access_token']}"}
    assert client.get("/auth/users", headers=member_headers).status_code == 403

    # 6. Admin can change member role to viewer
    upd = client.patch(f"/auth/users/{member_id}/role", json={"role": "viewer"}, headers=admin_headers)
    assert upd.status_code == 200
    assert upd.json()["role"] == "viewer"

    # 7. Viewer cannot access or export audit logs (403)
    assert client.get("/audit", headers=member_headers).status_code == 403
    assert client.get("/audit/export?format=csv", headers=member_headers).status_code == 403

    # 8. Admin can view and export audit logs in CSV and JSON
    logs = client.get("/audit", headers=admin_headers)
    assert logs.status_code == 200
    assert len(logs.json()) >= 1

    csv_resp = client.get("/audit/export?format=csv", headers=admin_headers)
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    assert "created_at,actor,action,target,details" in csv_resp.text

    json_resp = client.get("/audit/export?format=json", headers=admin_headers)
    assert json_resp.status_code == 200
    assert "application/json" in json_resp.headers["content-type"]
    assert isinstance(json_resp.json(), list)
