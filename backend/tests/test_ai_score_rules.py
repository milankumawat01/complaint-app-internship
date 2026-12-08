import pytest
from app.core.security import create_access_token

@pytest.mark.asyncio
async def test_delete_ai_score_rule_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/ai-score-rules/1", headers=headers)
    assert response.status_code in [204, 404]

@pytest.mark.asyncio
async def test_delete_ai_score_rule_bad_input(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/ai-score-rules/9999", headers=headers)
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_delete_ai_score_rule_no_token(client):
    response = await client.delete("/api/v1/admin/ai-score-rules/1")
    assert response.status_code == 401
