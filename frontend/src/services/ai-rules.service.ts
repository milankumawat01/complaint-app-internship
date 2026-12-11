
import api from "@/lib/api";

export type AiRuleAction = "AUTO_COMPLETE" | "REVIEW" | "REJECT";

export type AiScoreRule = {
  id: number;
  name: string;
  min_score: number;
  max_score: number;
  action: AiRuleAction;
};

export type AiScoreRulePayload = Omit<AiScoreRule, "id">;

export const getAiScoreRules = async (): Promise<AiScoreRule[]> => {
  const response = await api.get("/admin/ai-score-rules");
  return response.data;
};

export const createAiScoreRule = async (
  payload: AiScoreRulePayload,
): Promise<AiScoreRule> => {
  const response = await api.post("/admin/ai-score-rules", payload);
  return response.data;
};

export const updateAiScoreRule = async (
  id: number,
  payload: AiScoreRulePayload,
): Promise<AiScoreRule> => {
  const response = await api.patch(`/admin/ai-score-rules/${id}`, payload);
  return response.data;
};

export const deleteAiScoreRule = async (id: number): Promise<void> => {
  await api.delete(`/admin/ai-score-rules/${id}`);
};
