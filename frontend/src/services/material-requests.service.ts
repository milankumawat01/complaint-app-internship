
import api from "@/lib/api";

export type AdminMaterialRequest = {
  id: number;
  staff: {
    id: number;
    name: string;
  };
  product: {
    id: number;
    name: string;
    unit_short: string;
  };
  requested_qty: number;
  issued_qty: number | null;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "ISSUED" | "CANCELLED";
  reject_reason: string | null;
  admin: {
    id: number;
    name: string;
    role?: string;
  } | null;
  created_at: string;
  updated_at: string;
};

export type MaterialRequestsResponse = {
  items: AdminMaterialRequest[];
  total: number;
  page: number;
  page_size: number;
};

export const getAdminMaterialRequests = async (): Promise<MaterialRequestsResponse> => {
  const response = await api.get("/admin/material-requests", {
    params: {
      page: 1,
      page_size: 100,
    },
  });

  return response.data;
};
