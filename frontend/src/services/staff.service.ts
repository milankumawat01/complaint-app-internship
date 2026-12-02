import api from "@/lib/api";
export type Staff = {
  id: number;
  name: string;
  age: number;
  contact: string;
  email: string;
  profession: {
    id: number;
    name: string;
  };
  status: "ACTIVE" | "INACTIVE";
  created_at: string;
};

export type StaffFilters = {
  search?: string;
  status?: "ACTIVE" | "INACTIVE";
  profession_id?: number;
  page?: number;
  page_size?: number;
};

export type StaffListResponse = {
  items: Staff[];
  total: number;
  page: number;
  page_size: number;
};

export const getStaff = async (
  filters: StaffFilters = {},
): Promise<StaffListResponse> => {
  const response = await api.get("/admin/staff", {
    params: filters,
  });

  return response.data;
};

export const updateStaffStatus = async (
  id: number,
  status: "ACTIVE" | "INACTIVE",
): Promise<Staff> => {
  const response = await api.patch(`/admin/staff/${id}/status`, {
    status,
  });

  return response.data;
};