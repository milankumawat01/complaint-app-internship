import pytest
from app.core.security import create_access_token
from app.core import database
from app.modules.staff.models import Staff, Profession
from app.modules.notifications.models import NotificationTemplate

@pytest.mark.asyncio
async def test_staff_notifications_inbox_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/staff/notifications", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_staff_notifications_inbox_no_token(client):
    response = await client.get("/api/v1/staff/notifications")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_mark_notification_read_success(client):
    token = create_access_token({"sub": "2", "role": "staff"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/staff/notifications/1/read", headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_mark_notification_read_no_token(client):
    response = await client.post("/api/v1/staff/notifications/1/read")
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_list_notification_templates_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/notification-templates", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_create_notification_template_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/notification-templates", json={
        "title": "Task Assigned", "body": "You have a new task", "type": "TASK"
    }, headers=headers)
    assert response.status_code == 201

@pytest.mark.asyncio
async def test_update_notification_template_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/notification-templates/1", json={"title": "Updated"}, headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_send_manual_notification_success(client):
    async with database.AsyncSessionLocal() as db:
        prof = Profession(name="Notif Cleaner")
        db.add(prof)
        await db.flush()

        staff = Staff(
            name="Notif Staff", age=25, contact="1112223334",
            email="notif@staff.com", profession_id=prof.id, status="ACTIVE"
        )
        db.add(staff)
        await db.commit()
        await db.refresh(staff)
        staff_id = staff.id

    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/notifications/send", json={
        "staff_id": staff_id, "title": "Hello", "body": "Manual message"
    }, headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_sent_notifications_log_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/notifications", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_notification_image_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/notifications/image?file_key=test.png", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_list_banners_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.get("/api/v1/admin/banners", headers=headers)
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_create_banner_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.post("/api/v1/admin/banners", json={
        "image": "banner.png", "active": True, "title": "Sale"
    }, headers=headers)
    assert response.status_code == 201

@pytest.mark.asyncio
async def test_update_banner_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.patch("/api/v1/admin/banners/1", json={"active": False}, headers=headers)
    assert response.status_code in [200, 404]

@pytest.mark.asyncio
async def test_delete_banner_success(client):
    token = create_access_token({"sub": "1", "role": "admin"})
    headers = {"Authorization": f"Bearer {token}"}
    response = await client.delete("/api/v1/admin/banners/1", headers=headers)
    assert response.status_code in [204, 404]