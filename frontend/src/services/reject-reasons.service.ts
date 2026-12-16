
import api from "@/lib/api";
import type { RejectReason } from "@/types/inventory.types";

export const getRejectReasons = async (): Promise<RejectReason[]> => {
  const response = await api.get("/admin/reject-reasons");
  return response.data;
};

export const createRejectReason = async (
  reason: string,
): Promise<RejectReason> => {
  const response = await api.post("/admin/reject-reasons", { reason });
  return response.data;
};

export const deleteRejectReason = async (id: number): Promise<void> => {
  await api.delete(`/admin/reject-reasons/${id}`);
};
