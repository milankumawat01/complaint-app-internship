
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

export type RejectReasonOption = {
  id: number;
  reason: string;
};

export const getAdminMaterialRequests = async (): Promise<MaterialRequestsResponse> => {
  const response = await api.get("/admin/material-requests", {
    params: { page: 1, page_size: 100 },
  });

  return response.data;
};

export const acceptMaterialRequest = async (
  id: number,
): Promise<AdminMaterialRequest> => {
  const response = await api.post(`/admin/material-requests/${id}/accept`);
  return response.data;
};

export const rejectMaterialRequest = async (
  id: number,
  payload: {
    reject_reason_id?: number;
    custom_reason?: string;
  },
): Promise<AdminMaterialRequest> => {
  const response = await api.post(
    `/admin/material-requests/${id}/reject`,
    payload,
  );

  return response.data;
};

export const issueMaterialRequest = async (
  id: number,
  issued_qty: number,
): Promise<AdminMaterialRequest> => {
  const response = await api.post(
    `/admin/material-requests/${id}/issue`,
    { issued_qty },
  );

  return response.data;
};

export const getMaterialRequestRejectReasons = async (): Promise<
  RejectReasonOption[]
> => {
  const response = await api.get("/admin/reject-reasons");
  return response.data;
};
