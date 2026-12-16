
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ListChecks,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  MessageSquareText,
  AlertCircle,
} from "lucide-react";

import type { RejectReason } from "@/types/inventory.types";
import {
  getRejectReasons,
  createRejectReason,
  deleteRejectReason,
} from "@/services/reject-reasons.service";
import { useToast } from "@/components/ui/toast";

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: { data?: { detail?: string } };
    message?: string;
  };

  return (
    err.response?.data?.detail ||
    err.message ||
    "Something went wrong. Please try again."
  );
}

export default function AdminRejectReasons() {
  const { showToast } = useToast();

  const [reasons, setReasons] = useState<RejectReason[]>([]);
  const [reason, setReason] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadReasons = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getRejectReasons();
      setReasons(data);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadReasons();
  }, [loadReasons]);

  const filteredReasons = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return reasons;

    return reasons.filter((item) =>
      item.reason.toLowerCase().includes(query),
    );
  }, [reasons, search]);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedReason = reason.trim();

    if (!trimmedReason) {
      showToast("Please enter a reject reason.", "error");
      return;
    }

    if (
      reasons.some(
        (item) =>
          item.reason.trim().toLowerCase() ===
          trimmedReason.toLowerCase(),
      )
    ) {
      showToast("This reject reason already exists.", "error");
      return;
    }

    try {
      setSaving(true);

      const created = await createRejectReason(trimmedReason);

      setReasons((previous) => [...previous, created]);
      setReason("");

      showToast("Reject reason added successfully!", "success");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: RejectReason) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.reason}"?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(item.id);

      await deleteRejectReason(item.id);

      setReasons((previous) =>
        previous.filter((reasonItem) => reasonItem.id !== item.id),
      );

      showToast("Reject reason deleted successfully!", "success");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <ListChecks size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Reject Reasons
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage reasons used when rejecting material requests.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadReasons()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-white p-3 text-blue-600 shadow-sm">
            <MessageSquareText size={24} />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-600">
              Total Reject Reasons
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {reasons.length}
            </p>
          </div>
        </div>
      </div>

      {/* Add Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Add New Reject Reason
        </h2>

        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reject reason..."
            maxLength={150}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            disabled={saving || !reason.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            {saving ? "Adding..." : "Add Reason"}
          </button>
        </form>

        <p className="mt-2 text-xs text-slate-400">
          Maximum 150 characters.
        </p>
      </div>

      {/* Reasons List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              All Reject Reasons
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredReasons.length} reason(s) found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reasons..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-500">
            <RefreshCw size={20} className="animate-spin" />
            Loading reject reasons...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <AlertCircle size={30} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadReasons()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredReasons.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center">
            <MessageSquareText
              size={36}
              className="mb-3 text-slate-300"
            />
            <h3 className="font-semibold text-slate-700">
              {search ? "No matching reasons found" : "No reject reasons yet"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try searching with another keyword."
                : "Add your first reject reason using the form above."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReasons.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="break-words font-medium text-slate-800">
                      {item.reason}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Reason ID: #{item.id}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  disabled={deletingId !== null}
                  title="Delete reject reason"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  {deletingId === item.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
