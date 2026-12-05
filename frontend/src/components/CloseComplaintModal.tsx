
import { useState, type FormEvent } from "react";
import { X, CheckCircle2, Ban, Loader2 } from "lucide-react";

import {
  closeComplaint,
  type CloseComplaintStatus,
} from "@/services/complaints.service";

import type { ComplaintDetail } from "@/types/complaint.types";

type CloseComplaintModalProps = {
  complaint: ComplaintDetail;
  onClose: () => void;
  onSuccess: () => void;
};

export default function CloseComplaintModal({
  complaint,
  onClose,
  onSuccess,
}: CloseComplaintModalProps) {
  const [status, setStatus] =
    useState<CloseComplaintStatus>("COMPLETED");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedReason = reason.trim();

    if (!trimmedReason) {
      setError("Reason is required.");
      return;
    }

    if (trimmedReason.length < 5) {
      setError("Reason must be at least 5 characters.");
      return;
    }

    if (trimmedReason.length > 500) {
      setError("Reason cannot exceed 500 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await closeComplaint(complaint.id, {
        status,
        reason: trimmedReason,
      });

      onSuccess();
    } catch (err) {
      console.error("Failed to close complaint:", err);
      setError("Unable to update complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="close-complaint-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2
              id="close-complaint-title"
              className="text-lg font-semibold text-gray-900"
            >
              Close / Cancel Complaint
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Complaint #{complaint.number}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Select Action <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setStatus("COMPLETED")}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition ${
                  status === "COMPLETED"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <CheckCircle2 size={17} />
                Complete
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => setStatus("CANCELLED")}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition ${
                  status === "CANCELLED"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Ban size={17} />
                Cancel
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="complaint-close-reason"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Reason <span className="text-red-500">*</span>
            </label>

            <textarea
              id="complaint-close-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter the reason for completing or cancelling this complaint..."
              rows={4}
              maxLength={500}
              disabled={loading}
              required
              className="w-full resize-none rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {reason.length}/500 characters
            </p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !reason.trim()}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                status === "COMPLETED"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading
                ? "Saving..."
                : status === "COMPLETED"
                  ? "Complete Complaint"
                  : "Cancel Complaint"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
