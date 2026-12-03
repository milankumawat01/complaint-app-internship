
import api from "@/lib/api";

export type AuditEvent = {
  id: number;
  actor: {
    id: number;
    name: string;
    role: string;
  };
  action: string;
  entity: string;
  entity_id: number;
  data: Record<string, unknown>;
  created_at: string;
};

export type AuditFilters = {
  search?: string;
  actor_id?: number;
  entity?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
};

export type AuditListResponse = {
  items: AuditEvent[];
  total: number;
  page: number;
  page_size: number;
};

export const getAuditLogs = async (
  filters: AuditFilters = {},
): Promise<AuditListResponse> => {
  const response = await api.get("/admin/audit-log", {
    params: filters,
  });

  return response.data;
};
