
import api from "@/lib/api";

export type SubLocation = {
  id: number;
  location_id: number;
  name: string;
  floor?: string;
  block?: string;
  area_type: string;
  is_active: boolean;
};

export type SubLocationFormData = {
  location_id: number;
  name: string;
  floor?: string;
  block?: string;
  area_type: string;
};

export type SubLocationListResponse = {
  items: SubLocation[];
  total: number;
  page: number;
  page_size: number;
};

export const getSubLocations = async (
  location_id: number,
): Promise<SubLocationListResponse> => {
  const response = await api.get("/admin/sub-locations", {
    params: { location_id },
  });

  return response.data;
};

export const createSubLocation = async (
  data: SubLocationFormData,
): Promise<SubLocation> => {
  const response = await api.post("/admin/sub-locations", data);
  return response.data;
};

export const updateSubLocation = async (
  id: number,
  data: Partial<SubLocationFormData>,
): Promise<SubLocation> => {
  const response = await api.patch(`/admin/sub-locations/${id}`, data);
  return response.data;
};

export const deleteSubLocation = async (
  id: number,
): Promise<void> => {
  await api.delete(`/admin/sub-locations/${id}`);
};
