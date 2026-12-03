
import api from "@/lib/api";

export type Location = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  is_active: boolean;
  sub_locations: {
    id: number;
    name: string;
  }[];
};

export type LocationFilters = {
  search?: string;
  is_active?: boolean;
  page?: number;
  page_size?: number;
};

export type LocationListResponse = {
  items: Location[];
  total: number;
  page: number;
  page_size: number;
};

export type LocationFormData = {
  name: string;
  latitude: number;
  longitude: number;
};

export const getLocations = async (
  filters: LocationFilters = {},
): Promise<LocationListResponse> => {
  const response = await api.get("/admin/locations", {
    params: filters,
  });

  return response.data;
};

export const getLocationById = async (
  id: number,
): Promise<Location> => {
  const response = await api.get(`/admin/locations/${id}`);
  return response.data;
};

export const createLocation = async (
  data: LocationFormData,
): Promise<Location> => {
  const response = await api.post("/admin/locations", data);
  return response.data;
};

export const updateLocation = async (
  id: number,
  data: LocationFormData,
): Promise<Location> => {
  const response = await api.patch(`/admin/locations/${id}`, data);
  return response.data;
};

export const updateLocationStatus = async (
  id: number,
  is_active: boolean,
): Promise<Location> => {
  const response = await api.patch(`/admin/locations/${id}/status`, {
    is_active,
  });

  return response.data;
};

export const deleteLocation = async (
  id: number,
): Promise<void> => {
  await api.delete(`/admin/locations/${id}`);
};
