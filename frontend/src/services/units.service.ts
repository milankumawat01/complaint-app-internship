
import api from "@/lib/api";
import type { Unit } from "@/types/inventory.types";

export type UnitFormData = {
  name: string;
  short_name: string;
};

export const getUnits = async (): Promise<Unit[]> => {
  const response = await api.get("/admin/units");
  return response.data;
};

export const createUnit = async (
  data: UnitFormData,
): Promise<Unit> => {
  const response = await api.post("/admin/units", data);
  return response.data;
};

export const updateUnit = async (
  id: number,
  data: UnitFormData,
): Promise<Unit> => {
  const response = await api.patch(`/admin/units/${id}`, data);
  return response.data;
};

export const deleteUnit = async (id: number): Promise<void> => {
  await api.delete(`/admin/units/${id}`);
};
