
import api from "@/lib/api";

export type TimeSlot = {
  id: number;
  label: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
};

export type TimeSlotFormData = {
  label: string;
  start_time: string;
  end_time: string;
};

export const getTimeSlots = async (): Promise<TimeSlot[]> => {
  const response = await api.get("/admin/time-slots");
  return response.data;
};

export const createTimeSlot = async (
  data: TimeSlotFormData,
): Promise<TimeSlot> => {
  const response = await api.post("/admin/time-slots", data);
  return response.data;
};

export const updateTimeSlot = async (
  id: number,
  data: TimeSlotFormData,
): Promise<TimeSlot> => {
  const response = await api.patch(`/admin/time-slots/${id}`, data);
  return response.data;
};

export const deleteTimeSlot = async (id: number): Promise<void> => {
  await api.delete(`/admin/time-slots/${id}`);
};
