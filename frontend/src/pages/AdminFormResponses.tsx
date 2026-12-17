
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MessageSquare,
  CalendarDays,
  Eye,
  X,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  FileText,
  ClipboardList,
} from "lucide-react";

import {
  getFormById,
  getFormResponses,
} from "@/services/forms.service";

import type { Form, FormResponse } from "@/types/form.types";
import { useToast } from "@/components/ui/toast";

const PAGE_SIZE = 10;

function formatDate(value: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAnswer(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(", ");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function AdminFormResponses() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const formId = Number(id);

  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedResponse, setSelectedResponse] =
    useState<FormResponse | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadData = useCallback(async () => {
    if (!Number.isInteger(formId) || formId <= 0) {
      setError("Invalid form ID.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [formData, responseData] = await Promise.all([
        getFormById(formId),
        getFormResponses(formId, page, PAGE_SIZE),
      ]);

      setForm(formData);
      setResponses(responseData.items ?? []);
      setTotal(responseData.total ?? 0);
    } catch {
      setError("Unable to load form responses. Please try again.");
      showToast("Unable to load form responses.", "error");
    } finally {
      setLoading(false);
    }
  }, [formId, page, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const responseFields = useMemo(() => {
    if (!selectedResponse) return [];

    const knownFields = (form?.fields ?? []).map((field) => ({
      key: field.key,
      label: field.label,
      value: selectedResponse.data?.[field.key],
    }));

    const knownKeys = new Set(knownFields.map((field) => field.key));

    const additionalFields = Object.entries(
      selectedResponse.data ?? {},
    )
      .filter(([key]) => !knownKeys.has(key))
      .map(([key, value]) => ({
        key,
        label: key,
        value,
      }));

    return [...knownFields, ...additionalFields];
  }, [form, selectedResponse]);

  const getSummary = (response: FormResponse) => {
    const firstEntry = Object.entries(response.data ?? {})[0];

    if (!firstEntry) return "No answer available";

    const [key, value] = firstEntry;
    const fieldLabel =
      form?.fields.find((field) => field.key === key)?.label ?? key;

    return `${fieldLabel}: ${formatAnswer(value)}`;
  };

  return (
    <div className="w-full max-w-none space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/forms")}
            className="rounded-lg border border-slate-300 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
            title="Back to Forms"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
            <MessageSquare size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Form Responses
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {form?.name ?? `Form #${id}`} — View submitted responses.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Responses
            </p>
            <MessageSquare size={21} className="text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Form Fields
            </p>
            <ClipboardList size={21} className="text-violet-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {form?.fields?.length ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Form ID
            </p>
            <FileText size={21} className="text-blue-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            #{formId || "—"}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900">
            Submitted Responses
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select View Details to see all answers submitted in a response.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            Loading responses...
          </div>
        ) : error ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadData()}
              className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
        ) : responses.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
              <MessageSquare size={32} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No responses yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Responses submitted through this form will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">
                      Response ID
                    </th>
                    <th className="px-5 py-3 font-semibold">
                      Submitted At
                    </th>
                    <th className="px-5 py-3 font-semibold">
                      Response Summary
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {responses.map((response) => (
                    <tr
                      key={response.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          #{response.id}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays
                            size={15}
                            className="text-slate-400"
                          />
                          {formatDate(response.created_at)}
                        </span>
                      </td>

                      <td className="max-w-sm truncate px-5 py-4 text-slate-600">
                        {getSummary(response)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedResponse(response)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, total)} of {total} responses
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="min-w-20 text-center text-sm font-medium text-slate-700">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedResponse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelectedResponse(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="response-detail-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2
                  id="response-detail-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Response #{selectedResponse.id}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Submitted {formatDate(selectedResponse.created_at)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedResponse(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close response details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-4 overflow-y-auto p-5">
              {responseFields.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No answer details available.
                </p>
              ) : (
                responseFields.map((field) => (
                  <div
                    key={field.key}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {field.label}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm font-medium text-slate-800">
                      {formatAnswer(field.value)}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end border-t border-slate-200 px-5 py-4">
              <button
                type="button"
                onClick={() => setSelectedResponse(null)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminFormResponses;
