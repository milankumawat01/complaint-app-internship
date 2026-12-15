
import api from "@/lib/api";
import type {
  Banner,
  NotificationTemplate,
  NotificationLog,
  StaffNotification,
} from "@/types/notification.types";

// ==================== RESPONSE TYPES ====================

export type NotificationLogsResponse = {
  items: NotificationLog[];
  total: number;
  page: number;
  page_size: number;
};

export type NotificationLogsFilters = {
  page?: number;
  page_size?: number;
  channel?: string;
  status?: string;
  from?: string;
  to?: string;
};

export type SendNotificationPayload = {
  staff_id?: number;
  all?: boolean;
  title: string;
  body: string;
  image_url?: string;
};

export type SendNotificationResponse = {
  queued: number;
};

export type CreateBannerPayload = {
  title: string;
  starts_on: string;
  ends_on: string;
  file: File;
};

export type UpdateBannerPayload = {
  title?: string;
  starts_on?: string;
  ends_on?: string;
  is_active?: boolean;
};

export type StaffNotificationsResponse = {
  items: StaffNotification[];
  total: number;
  page: number;
  page_size: number;
};

// ==================== DEVICE APIs #123–124 ====================

export const registerDevice = async (payload: {
  fcm_token: string;
  platform: "ANDROID" | "IOS" | "WEB";
  device_name?: string;
}) => {
  const response = await api.post("/devices", payload);
  return response.data;
};

export const unregisterDevice = async (
  fcmToken: string,
): Promise<void> => {
  await api.delete(`/devices/${encodeURIComponent(fcmToken)}`);
};

// ==================== STAFF NOTIFICATION APIs #125–126 ====================

export const getStaffNotifications = async (
  page = 1,
  pageSize = 10,
  unread?: boolean,
): Promise<StaffNotificationsResponse> => {
  const response = await api.get("/staff/notifications", {
    params: {
      page,
      page_size: pageSize,
      ...(unread === undefined ? {} : { unread }),
    },
  });

  return response.data;
};

export const markStaffNotificationRead = async (
  id: number,
): Promise<StaffNotification> => {
  const response = await api.post(`/staff/notifications/${id}/read`);
  return response.data;
};

// ==================== TEMPLATE APIs #127–128 ====================

export const getNotificationTemplates = async (): Promise<
  NotificationTemplate[]
> => {
  const response = await api.get("/admin/notification-templates");
  return response.data;
};

export const updateNotificationTemplate = async (
  type: string,
  payload: { title: string; body: string },
): Promise<NotificationTemplate> => {
  const response = await api.patch(
    `/admin/notification-templates/${encodeURIComponent(type)}`,
    payload,
  );

  return response.data;
};

// ==================== SEND NOTIFICATION APIs #129, #131 ====================

export const sendNotification = async (
  payload: SendNotificationPayload,
): Promise<SendNotificationResponse> => {
  const response = await api.post("/admin/notifications/send", payload);
  return response.data;
};

export const uploadNotificationImage = async (
  file: File,
): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    "/admin/notifications/image",
    formData,
  );

  return response.data;
};

// ==================== NOTIFICATION LOGS API #130 ====================

export const getNotificationLogs = async (
  filters: NotificationLogsFilters = {},
): Promise<NotificationLogsResponse> => {
  const response = await api.get("/admin/notifications", {
    params: filters,
  });

  return response.data;
};

// ==================== BANNER APIs #132–136 ====================

export const getBanners = async (): Promise<Banner[]> => {
  const response = await api.get("/admin/banners");
  return response.data;
};

export const createBanner = async (
  payload: CreateBannerPayload,
): Promise<Banner> => {
  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("starts_on", payload.starts_on);
  formData.append("ends_on", payload.ends_on);
  formData.append("file", payload.file);

  const response = await api.post("/admin/banners", formData);
  return response.data;
};

export const updateBanner = async (
  id: number,
  payload: UpdateBannerPayload,
): Promise<Banner> => {
  const response = await api.patch(`/admin/banners/${id}`, payload);
  return response.data;
};

export const deleteBanner = async (id: number): Promise<void> => {
  await api.delete(`/admin/banners/${id}`);
};

export const getActiveStaffBanners = async (): Promise<Banner[]> => {
  const response = await api.get("/staff/banners");
  return response.data;
};
