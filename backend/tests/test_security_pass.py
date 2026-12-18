import pytest
from app.main import app

def test_all_routes_have_auth():
    public_prefixes = ("/health", "/api/v1/public", "/api/v1/auth", "/docs", "/openapi.json", "/redoc")
    missing = []
    for route in app.routes:
        path = getattr(route, "path", "")
        if path.startswith(public_prefixes):
            continue
        if not path.startswith("/api/"):
            continue
        deps = getattr(route, "dependant", None)
        if not deps or not deps.dependencies:
            missing.append(path)
    assert missing == [], f"Routes without auth: {missing}"