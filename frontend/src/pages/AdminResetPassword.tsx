
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import ErrorState from "@/components/ErrorState";
import type { Admin } from "@/types/admin.types";
import type { PageResponse } from "@/types/common.types";

function AdminResetPassword() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [admins, setAdmins] = useState<Admin[]>([]);
  const [adminId, setAdminId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<PageResponse<Admin>>(
          "/admin/admins",
          { params: { page: 1, page_size: 100 } },
        );

        setAdmins(response.data.items);
      } catch {
        setError("Unable to load admin list. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void fetchAdmins();
  }, []);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!adminId) {
      showToast("Please select an admin.", "error");
      return;
    }

    if (newPassword.length < 8) {
      showToast("Password must be at least 8 characters.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(
        `/admin/admins/${adminId}/reset-password`,
        { new_password: newPassword },
      );

      showToast("Admin password reset successfully!", "success");
      setAdminId("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      showToast("Unable to reset admin password.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
        <p className="mt-3 text-sm text-gray-500">Loading admins...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Reset Admin Password
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Set a new password for an admin account.
        </p>
      </div>

      {admins.length === 0 ? (
        <div className="rounded-lg border bg-white p-8 text-center">
          <p className="font-medium text-gray-700">No admins found.</p>
          <p className="mt-1 text-sm text-gray-500">
            Create an admin account before resetting its password.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border bg-white p-5 shadow-sm sm:p-6"
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Select Admin
            </label>
            <select
              value={adminId}
              onChange={(event) => setAdminId(event.target.value)}
              required
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Choose an admin</option>
              {admins.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.name} ({admin.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Enter new password"
              required
              minLength={8}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              Password must be at least 8 characters.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              required
              minLength={8}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/admin/admins")}
              disabled={submitting}
              className="rounded-md border px-4 py-2 text-sm hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default AdminResetPassword;
