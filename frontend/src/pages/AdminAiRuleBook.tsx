
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  createAiScoreRule,
  deleteAiScoreRule,
  getAiScoreRules,
  updateAiScoreRule,
  type AiRuleAction,
  type AiScoreRule,
  type AiScoreRulePayload,
} from "@/services/ai-rules.service";
import { useToast } from "@/components/ui/toast";

const ACTIONS: {
  value: AiRuleAction;
  label: string;
  description: string;
  color: string;
  barColor: string;
}[] = [
  {
    value: "AUTO_COMPLETE",
    label: "Auto Complete",
    description: "Automatically approve the execution",
    color: "bg-emerald-100 text-emerald-700",
    barColor: "bg-emerald-500",
  },
  {
    value: "REVIEW",
    label: "Needs Review",
    description: "Send execution for admin review",
    color: "bg-amber-100 text-amber-700",
    barColor: "bg-amber-500",
  },
  {
    value: "REJECT",
    label: "Reject",
    description: "Reject the execution",
    color: "bg-rose-100 text-rose-700",
    barColor: "bg-rose-500",
  },
];

const EMPTY_FORM: AiScoreRulePayload = {
  name: "",
  min_score: 0,
  max_score: 100,
  action: "REVIEW",
};

function getAction(action: AiRuleAction) {
  return ACTIONS.find((item) => item.value === action) ?? ACTIONS[1];
}

function validateRule(
  form: AiScoreRulePayload,
  rules: AiScoreRule[],
  editingId: number | null,
): string {
  if (!form.name.trim()) {
    return "Please enter a rule name.";
  }

  if (
    !Number.isInteger(form.min_score) ||
    !Number.isInteger(form.max_score) ||
    form.min_score < 0 ||
    form.max_score > 100
  ) {
    return "Scores must be whole numbers between 0 and 100.";
  }

  if (form.min_score > form.max_score) {
    return "Minimum score cannot be greater than maximum score.";
  }

  const overlap = rules.some(
    (rule) =>
      rule.id !== editingId &&
      form.min_score <= rule.max_score &&
      form.max_score >= rule.min_score,
  );

  if (overlap) {
    return "Score range overlaps with an existing rule. Please choose a different range.";
  }

  return "";
}

function AdminAiRuleBook() {
  const { showToast } = useToast();

  const [rules, setRules] = useState<AiScoreRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AiScoreRulePayload>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<AiScoreRule | null>(null);

  const loadRules = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAiScoreRules();
      setRules(data);
    } catch {
      setError("Unable to load AI score rules. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRules();
  }, [loadRules]);

  const sortedRules = useMemo(
    () => [...rules].sort((a, b) => a.min_score - b.min_score),
    [rules],
  );

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (rule: AiScoreRule) => {
    setEditingId(rule.id);
    setForm({
      name: rule.name,
      min_score: rule.min_score,
      max_score: rule.max_score,
      action: rule.action,
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setFormError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: AiScoreRulePayload = {
      name: form.name.trim(),
      min_score: Number(form.min_score),
      max_score: Number(form.max_score),
      action: form.action,
    };

    const validationError = validateRule(payload, rules, editingId);

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      if (editingId === null) {
        await createAiScoreRule(payload);
        showToast("AI rule created successfully.", "success");
      } else {
        await updateAiScoreRule(editingId, payload);
        showToast("AI rule updated successfully.", "success");
      }

      setModalOpen(false);
      await loadRules();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "detail" in err.response.data
          ? String(err.response.data.detail)
          : "Unable to save the AI rule.";

      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeletingId(deleteTarget.id);

    try {
      await deleteAiScoreRule(deleteTarget.id);
      showToast("AI rule deleted successfully.", "success");
      setDeleteTarget(null);
      await loadRules();
    } catch {
      showToast("Unable to delete the AI rule.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const updateField = <K extends keyof AiScoreRulePayload>(
    key: K,
    value: AiScoreRulePayload[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setFormError("");
  };

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-indigo-600" size={25} />
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              AI Rule Book
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Configure score ranges and automatic execution decisions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void loadRules()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Rule
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Rules</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {rules.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Score Scale</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">0–100</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Actions</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {new Set(rules.map((rule) => rule.action)).size}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center gap-2">
          <SlidersHorizontal size={19} className="text-indigo-600" />
          <h2 className="font-semibold text-slate-900">Score Range Overview</h2>
        </div>

        <div className="mb-3 flex justify-between text-xs font-medium text-slate-500">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>

        <div className="relative h-5 overflow-hidden rounded-full bg-slate-100">
          {sortedRules.map((rule) => {
            const action = getAction(rule.action);
            return (
              <div
                key={rule.id}
                title={`${rule.name}: ${rule.min_score}–${rule.max_score}`}
                className={`absolute top-0 h-full ${action.barColor}`}
                style={{
                  left: `${rule.min_score}%`,
                  width: `${rule.max_score - rule.min_score + 1}%`,
                }}
              />
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {ACTIONS.map((action) => (
            <div key={action.value} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-sm ${action.barColor}`} />
              <span className="text-xs text-slate-600">{action.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Configured Rules</h2>
          <p className="mt-1 text-sm text-slate-500">
            Each score can belong to only one rule range.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading AI rules...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-rose-600">{error}</p>
            <button
              onClick={() => void loadRules()}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : rules.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck className="mx-auto text-slate-300" size={38} />
            <h3 className="mt-3 font-semibold text-slate-800">
              No AI rules configured
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create your first score rule to get started.
            </p>
            <button
              onClick={openCreate}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Create Rule
            </button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Rule Name</th>
                    <th className="px-5 py-4">Score Range</th>
                    <th className="px-5 py-4">Range Bar</th>
                    <th className="px-5 py-4">Action</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedRules.map((rule) => {
                    const action = getAction(rule.action);
                    return (
                      <tr key={rule.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-semibold text-slate-800">
                          {rule.name}
                        </td>
                        <td className="px-5 py-4 font-medium text-slate-700">
                          {rule.min_score} – {rule.max_score}
                        </td>
                        <td className="min-w-48 px-5 py-4">
                          <div className="relative h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`absolute top-0 h-full rounded-full ${action.barColor}`}
                              style={{
                                left: `${rule.min_score}%`,
                                width: `${rule.max_score - rule.min_score + 1}%`,
                              }}
                            />
                          </div>
                          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                            <span>0</span>
                            <span>100</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${action.color}`}
                          >
                            {action.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEdit(rule)}
                              title="Edit rule"
                              className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                            >
                              <Pencil size={17} />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(rule)}
                              title="Delete rule"
                              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 p-4 md:hidden">
              {sortedRules.map((rule) => {
                const action = getAction(rule.action);
                return (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {rule.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Score: {rule.min_score} – {rule.max_score}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${action.color}`}
                      >
                        {action.label}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="relative h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`absolute top-0 h-full rounded-full ${action.barColor}`}
                          style={{
                            left: `${rule.min_score}%`,
                            width: `${rule.max_score - rule.min_score + 1}%`,
                          }}
                        />
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                        <span>0</span>
                        <span>100</span>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        onClick={() => openEdit(rule)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-600"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(rule)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-rose-600"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId === null ? "Create AI Rule" : "Edit AI Rule"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Define a unique score range and its action.
                </p>
              </div>
              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Rule Name
                </label>
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Excellent execution"
                  maxLength={80}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Minimum Score
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={form.min_score}
                    onChange={(event) =>
                      updateField("min_score", Number(event.target.value))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Maximum Score
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={form.max_score}
                    onChange={(event) =>
                      updateField("max_score", Number(event.target.value))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Action
                </label>
                <div className="space-y-2">
                  {ACTIONS.map((action) => (
                    <label
                      key={action.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                        form.action === action.value
                          ? "border-indigo-400 bg-indigo-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="rule-action"
                        value={action.value}
                        checked={form.action === action.value}
                        onChange={() => updateField("action", action.value)}
                        className="mt-1 accent-indigo-600"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-slate-800">
                          {action.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500">
                          {action.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {formError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId === null
                      ? "Create Rule"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900">Delete AI Rule?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleDelete()}
                disabled={deletingId !== null}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deletingId !== null ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminAiRuleBook;
