
import { useEffect, useState } from "react";
import {
  X,
  CalendarDays,
  Clock3,
  MapPin,
  UserRound,
  Phone,
  Mail,
  Star,
  History,
  ClipboardList,
  CheckCircle2,
  Pencil,
  Ban,
} from "lucide-react";

import { getComplaintById } from "@/services/complaints.service";
import type {
  ComplaintDetail,
  ComplaintStatus,
} from "@/types/complaint.types";

import EditComplaintForm from "./EditComplaintForm";
import CloseComplaintModal from "./CloseComplaintModal";

type ComplaintDetailDrawerProps = {
  complaintId: number;
  onClose: () => void;
  onUpdated: () => void;
};

const statusStyles: Record<ComplaintStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ASSIGNED: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const statusLabels: Record<ComplaintStatus, string> = {
  PENDING: "Pending",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const formatDate = (date: string | null | undefined) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function ComplaintDetailDrawer({
  complaintId,
  onClose,
  onUpdated,
}: ComplaintDetailDrawerProps) {
  const [complaint, setComplaint] =
    useState<ComplaintDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const loadComplaint = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getComplaintById(complaintId);
      setComplaint(data);
    } catch {
      setError("Unable to load complaint details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchComplaint = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getComplaintById(complaintId);

        if (isMounted) {
          setComplaint(data);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load complaint details. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchComplaint();

    return () => {
      isMounted = false;
    };
  }, [complaintId]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isClosing) {
          setIsClosing(false);
        } else if (isEditing) {
          setIsEditing(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, isClosing, isEditing]);

  const handleEditSuccess = async () => {
    setIsEditing(false);
    onUpdated();
    await loadComplaint();
  };

  const handleCloseSuccess = async () => {
    setIsClosing(false);
    onUpdated();
    await loadComplaint();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="complaint-drawer-title"
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-5">
          <div>
            <p className="text-sm text-gray-500">
              Complaint Details
            </p>

            <h2
              id="complaint-drawer-title"
              className="mt-1 text-xl font-semibold text-gray-900"
            >
              {complaint ? `#${complaint.number}` : "Complaint"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {complaint &&
              complaint.status !== "COMPLETED" &&
              complaint.status !== "CANCELLED" && (
                <button
                  type="button"
                  onClick={() => setIsClosing(true)}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                >
                  <Ban size={16} />
                  Close / Cancel
                </button>
              )}

            {complaint && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                <Pencil size={16} />
                Edit Complaint
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close complaint details"
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="mt-3 text-sm text-gray-500">
                  Loading complaint details...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-center">
              <p className="font-medium text-red-700">{error}</p>

              <button
                type="button"
                onClick={loadComplaint}
                className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          ) : complaint ? (
            <div className="space-y-6">
              {/* Status */}
              <section className="rounded-xl border p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      Current Status
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                        statusStyles[complaint.status]
                      }`}
                    >
                      {statusLabels[complaint.status]}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      Complaint ID
                    </p>
                    <p className="mt-1 font-semibold text-gray-900">
                      #{complaint.number}
                    </p>
                  </div>
                </div>
              </section>

              {/* Complaint Information */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <ClipboardList size={19} className="text-blue-600" />
                  <h3 className="font-semibold text-gray-900">
                    Complaint Information
                  </h3>
                </div>

                <div className="grid gap-4 rounded-xl border p-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">
                      Complaint Type
                    </p>
                    <p className="mt-1 font-medium text-gray-900">
                      {complaint.type?.name ?? "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Block / Address
                    </p>
                    <p className="mt-1 flex items-center gap-2 font-medium text-gray-900">
                      <MapPin size={15} />
                      {complaint.block || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Preferred Time
                    </p>
                    <p className="mt-1 flex items-center gap-2 font-medium text-gray-900">
                      <Clock3 size={15} />
                      {complaint.preferred_time || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Submitted On
                    </p>
                    <p className="mt-1 flex items-center gap-2 font-medium text-gray-900">
                      <CalendarDays size={15} />
                      {formatDate(complaint.created_at)}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">
                      Description
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                      {complaint.description || "No description provided"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Resident Information */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <UserRound size={19} className="text-blue-600" />
                  <h3 className="font-semibold text-gray-900">
                    Resident Information
                  </h3>
                </div>

                <div className="space-y-3 rounded-xl border p-5">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="mt-1 font-medium text-gray-900">
                      {complaint.resident_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Contact</p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-700">
                      <Phone size={15} />
                      {complaint.resident_contact || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-700">
                      <Mail size={15} />
                      {complaint.resident_email || "Not available"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Assigned Staff */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <UserRound size={19} className="text-blue-600" />
                  <h3 className="font-semibold text-gray-900">
                    Assigned Staff
                  </h3>
                </div>

                {complaint.staff ? (
                  <div className="rounded-xl border p-5">
                    <p className="font-semibold text-gray-900">
                      {complaint.staff.name}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                      <Phone size={15} />
                      {complaint.staff.contact || "Contact not available"}
                    </p>

                    {complaint.started_at && (
                      <p className="mt-3 text-xs text-gray-500">
                        Started: {formatDate(complaint.started_at)}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-5 text-center text-sm text-gray-500">
                    No staff assigned yet.
                  </div>
                )}
              </section>

              {/* Status Timeline */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <History size={19} className="text-blue-600" />
                  <h3 className="font-semibold text-gray-900">
                    Status Timeline
                  </h3>
                </div>

                {complaint.history.length > 0 ? (
                  <div className="space-y-0 rounded-xl border p-5">
                    {complaint.history.map((entry, index) => (
                      <div
                        key={`${entry.created_at}-${index}`}
                        className="relative flex gap-3 pb-6 last:pb-0"
                      >
                        <div className="flex flex-col items-center">
                          <div className="rounded-full bg-blue-100 p-2 text-blue-600">
                            <CheckCircle2 size={17} />
                          </div>

                          {index !== complaint.history.length - 1 && (
                            <div className="mt-1 w-px flex-1 bg-gray-200" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900">
                            {statusLabels[entry.to_status]}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {formatDate(entry.created_at)}
                          </p>

                          {entry.note && (
                            <p className="mt-2 text-sm text-gray-600">
                              {entry.note}
                            </p>
                          )}

                          {entry.actor?.name && (
                            <p className="mt-1 text-xs text-gray-500">
                              By: {entry.actor.name}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-5 text-center text-sm text-gray-500">
                    No status history available.
                  </div>
                )}
              </section>

              {/* Rating */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Star size={19} className="text-yellow-500" />
                  <h3 className="font-semibold text-gray-900">
                    Resident Rating
                  </h3>
                </div>

                <div className="rounded-xl border p-5">
                  {complaint.rating !== null ? (
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }, (_, index) => (
                            <Star
                              key={index}
                              size={20}
                              className={
                                index < complaint.rating!
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }
                            />
                          ))}
                        </div>

                        <span className="font-semibold text-gray-900">
                          {complaint.rating}/5
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No rating submitted by the resident yet.
                    </p>
                  )}

                  {complaint.completed_at && (
                    <p className="mt-3 text-xs text-gray-500">
                      Completed: {formatDate(complaint.completed_at)}
                    </p>
                  )}
                </div>
              </section>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Close Details
          </button>
        </div>
      </aside>

      {/* Edit Complaint Form */}
      {isEditing && complaint && (
        <EditComplaintForm
          complaint={complaint}
          onClose={() => setIsEditing(false)}
          onSuccess={handleEditSuccess}
        />
      )}

      {/* Close / Cancel Complaint Modal */}
      {isClosing && complaint && (
        <CloseComplaintModal
          complaint={complaint}
          onClose={() => setIsClosing(false)}
          onSuccess={handleCloseSuccess}
        />
      )}
    </div>
  );
}

export default ComplaintDetailDrawer;
