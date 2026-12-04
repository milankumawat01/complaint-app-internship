
import { useEffect, useState } from "react";
import { X, UserRound, LoaderCircle, RefreshCw } from "lucide-react";

import { assignComplaint } from "@/services/complaints.service";
import { getStaff, type Staff } from "@/services/staff.service";
import type { Complaint } from "@/types/complaint.types";

type AssignComplaintModalProps = {
  complaint: Complaint;
  onClose: () => void;
  onAssigned: () => void;
};

const normalizeProfessionName = (name: string) => {
  const normalized = name.trim().toLowerCase();

  const aliases: Record<string, string> = {
    plumbing: "plumber",
    electrical: "electrician",
  };

  return aliases[normalized] ?? normalized;
};

function AssignComplaintModal({
  complaint,
  onClose,
  onAssigned,
}: AssignComplaintModalProps) {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState(
    complaint.staff?.id ? String(complaint.staff.id) : "",
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isReassignment = complaint.staff !== null;

  useEffect(() => {
    let active = true;

    const loadStaff = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getStaff({
          status: "ACTIVE",
          page: 1,
          page_size: 100,
        });

        const requiredProfession = normalizeProfessionName(
          complaint.type.name,
        );

        const matchingStaff = response.items.filter(
          (item) =>
            normalizeProfessionName(item.profession.name) ===
            requiredProfession,
        );

        if (active) {
          setStaffList(matchingStaff);
        }
      } catch {
        if (active) {
          setError("Unable to load staff. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadStaff();

    return () => {
      active = false;
    };
  }, [complaint.type.name]);

  const handleSubmit = async () => {
    if (!selectedStaffId) {
      setError("Please select a staff member.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await assignComplaint(complaint.id, Number(selectedStaffId));
      setSuccess("Staff assigned successfully.");
      onAssigned();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to assign staff.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b px-6 py-5">
          <div>
            <h2
              id="assign-modal-title"
              className="text-xl font-semibold text-gray-900"
            >
              {isReassignment ? "Re-assign Complaint" : "Assign Complaint"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Complaint #{complaint.number}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Complaint category
            </p>
            <p className="mt-1 font-semibold text-gray-900">
              {complaint.type.name}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Resident: {complaint.resident_name}
            </p>
          </div>

          <div>
            <label
              htmlFor="assign-staff"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Select active staff
            </label>

            {loading ? (
              <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-gray-500">
                <LoaderCircle size={18} className="animate-spin" />
                Loading matching staff...
              </div>
            ) : staffList.length === 0 ? (
              <div className="rounded-lg border border-dashed p-5 text-center">
                <UserRound className="mx-auto text-gray-400" size={28} />
                <p className="mt-2 text-sm font-medium text-gray-700">
                  No active matching staff found
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Add an active staff member with the {complaint.type.name} profession.
                </p>
              </div>
            ) : (
              <select
                id="assign-staff"
                value={selectedStaffId}
                onChange={(event) => {
                  setSelectedStaffId(event.target.value);
                  setError("");
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Choose staff member</option>

                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name} — {staff.profession.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {selectedStaffId && (
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
              {(() => {
                const selectedStaff = staffList.find(
                  (item) => item.id === Number(selectedStaffId),
                );

                if (!selectedStaff) return null;

                return (
                  <>
                    <p className="text-sm font-semibold text-blue-900">
                      Selected staff
                    </p>
                    <p className="mt-1 text-sm text-blue-800">
                      {selectedStaff.name}
                    </p>
                    <p className="mt-1 text-xs text-blue-700">
                      {selectedStaff.contact} · {selectedStaff.email}
                    </p>
                  </>
                );
              })()}
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || submitting || staffList.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : isReassignment ? (
              <RefreshCw size={16} />
            ) : (
              <UserRound size={16} />
            )}

            {submitting
              ? "Saving..."
              : isReassignment
                ? "Re-assign Staff"
                : "Assign Staff"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AssignComplaintModal;
