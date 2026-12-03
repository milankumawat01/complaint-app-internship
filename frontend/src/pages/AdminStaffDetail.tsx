
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  Trash2,
  UserRound,
  FileText,
} from "lucide-react";

import Confirm from "@/components/ui/confirm";
import ErrorState from "@/components/ErrorState";
import { useToast } from "@/components/ui/toast";

import {
  getStaffById,
  getStaffComplaints,
  updateStaffStatus,
  deleteStaff,
  type Staff,
  type StaffComplaint,
} from "@/services/staff.service";

function AdminStaffDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [staff, setStaff] = useState<Staff | null>(null);
  const [complaints, setComplaints] = useState<StaffComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState<
    "delete" | "status" | null
  >(null);

  useEffect(() => {
    const loadDetails = async () => {
      if (!id || !Number.isFinite(Number(id))) {
        setLoading(false);
        setError(false);
        setStaff(null);
        return;
      }

      try {
        setLoading(true);
        setError(false);

        const staffId = Number(id);

        const [staffData, complaintData] = await Promise.all([
          getStaffById(staffId),
          getStaffComplaints(staffId),
        ]);

        setStaff(staffData);
        setComplaints(complaintData.items);
      } catch {
        setError(true);
        showToast("Failed to load staff details.", "error");
      } finally {
        setLoading(false);
      }
    };

    void loadDetails();
  }, [id, retryCount]);

  const handleAction = async () => {
    if (!staff) return;

    try {
      setActionLoading(true);

      if (actionType === "delete") {
        await deleteStaff(staff.id);

        showToast("Staff deleted successfully!", "success");
        navigate("/admin/staff");
        return;
      }

      if (actionType === "status") {
        const newStatus =
          staff.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        await updateStaffStatus(staff.id, newStatus);

        setStaff({ ...staff, status: newStatus });

        showToast(
          newStatus === "ACTIVE"
            ? "Staff activated successfully!"
            : "Staff deactivated successfully!",
          "success",
        );
      }
    } catch {
      showToast("Action failed. Please try again.", "error");
    } finally {
      setActionLoading(false);
      setConfirmOpen(false);
      setActionType(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="text-sm text-gray-500">
            Loading staff details...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message="Unable to load staff details. Please try again."
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  if (!staff) {
    return (
      <div className="space-y-4 rounded-xl border bg-white p-6 text-center sm:p-8">
        <UserRound size={36} className="mx-auto text-gray-400" />
        <p className="text-gray-600">Staff details not found.</p>
        <button
          type="button"
          onClick={() => navigate("/admin/staff")}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Back to Staff
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin/staff")}
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Staff
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            Staff Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View staff profile and complaint history.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={() =>
              navigate(`/admin/staff/${staff.id}/edit`)
            }
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit Staff
          </button>

          <button
            type="button"
            onClick={() => {
              setActionType("status");
              setConfirmOpen(true);
            }}
            className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {staff.status === "ACTIVE" ? "Deactivate" : "Activate"}
          </button>

          <button
            type="button"
            onClick={() => {
              setActionType("delete");
              setConfirmOpen(true);
            }}
            className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      {/* Staff Profile */}
      <div className="rounded-xl border bg-white p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="rounded-full bg-blue-100 p-3 text-blue-600">
            <User size={28} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-xl font-semibold text-gray-800">
              {staff.name}
            </h2>
            <p className="text-sm text-gray-500">
              Staff ID: {staff.id}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              staff.status === "ACTIVE"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {staff.status}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex min-w-0 items-center gap-3">
            <UserRound className="shrink-0 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Age</p>
              <p className="font-medium text-gray-800">
                {staff.age} years
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <Mail className="shrink-0 text-gray-400" />
            <div className="min-w-0">
              <p className="text-xs text-gray-500">Email</p>
              <p className="break-all font-medium text-gray-800">
                {staff.email}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <Phone className="shrink-0 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Contact</p>
              <p className="break-words font-medium text-gray-800">
                {staff.contact}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <Briefcase className="shrink-0 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Profession</p>
              <p className="font-medium text-gray-800">
                {staff.profession.name}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <Calendar className="shrink-0 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Created At</p>
              <p className="font-medium text-gray-800">
                {new Date(staff.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Complaint History */}
      <div className="rounded-xl border bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <FileText className="shrink-0 text-blue-600" size={22} />
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Complaint History
            </h2>
            <p className="text-sm text-gray-500">
              Complaints assigned to this staff member.
            </p>
          </div>
        </div>

        {complaints.length === 0 ? (
          <div className="rounded-lg bg-gray-50 px-4 py-10 text-center">
            <FileText
              size={32}
              className="mx-auto mb-3 text-gray-400"
            />
            <p className="font-medium text-gray-700">
              No complaints found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              There is no complaint history available for this staff member.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">Complaint ID</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Created At</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id} className="border-b">
                    <td className="p-3">{complaint.id}</td>
                    <td className="p-3">
                      {complaint.title || complaint.description || "-"}
                    </td>
                    <td className="p-3">
                      {complaint.status || "-"}
                    </td>
                    <td className="p-3">
                      {complaint.created_at
                        ? new Date(
                            complaint.created_at,
                          ).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <Confirm
        isOpen={confirmOpen}
        title={
          actionType === "delete"
            ? "Delete Staff"
            : staff.status === "ACTIVE"
              ? "Deactivate Staff"
              : "Activate Staff"
        }
        message={
          actionType === "delete"
            ? `Are you sure you want to permanently delete ${staff.name}?`
            : `Are you sure you want to ${
                staff.status === "ACTIVE" ? "deactivate" : "activate"
              } ${staff.name}?`
        }
        confirmText={
          actionLoading
            ? "Please wait..."
            : actionType === "delete"
              ? "Yes, Delete"
              : staff.status === "ACTIVE"
                ? "Yes, Deactivate"
                : "Yes, Activate"
        }
        cancelText="Cancel"
        onConfirm={handleAction}
        onCancel={() => {
          if (!actionLoading) {
            setConfirmOpen(false);
            setActionType(null);
          }
        }}
      />
    </div>
  );
}

export default AdminStaffDetail;
