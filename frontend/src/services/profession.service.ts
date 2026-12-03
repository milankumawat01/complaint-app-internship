
import api from "@/lib/api";
import type { Profession } from "@/types/admin.types";

export const getProfessions = async () => {
  const { data } = await api.get<Profession[]>("/admin/professions");
  return data;
};

export const createProfession = async (name: string) => {
  const { data } = await api.post<Profession>("/admin/professions", {
    name,
  });
  return data;
};

export const updateProfession = async (
  id: number,
  name: string,
) => {
  const { data } = await api.patch<Profession>(
    `/admin/professions/${id}`,
    { name },
  );
  return data;
};

export const deleteProfession = async (id: number) => {
  await api.delete(`/admin/professions/${id}`);
};
