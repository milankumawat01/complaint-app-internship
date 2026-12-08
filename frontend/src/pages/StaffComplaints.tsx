
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  RefreshCw,
  Play,
  CheckCircle2,
  LogOut,
  Clock,
  MapPin,
  UserRound,
  AlertCircle,
} from "lucide-react";

import {
  getStaffWorkComplaints,
  startStaffComplaint,
  completeStaffComplaint,
  type StaffWorkComplaint,
} from "@/services/staff.service";

import { clearSession } from "@/lib/auth";

function StaffComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState<StaffWorkComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [otpValues, setOtpValues] = useState<Record<number, string>>({});
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const loadComplaints = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getStaffWorkComplaints();
      setComplaints(response.items);
    } catch {
      setError("Unable to load complaints. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadComplaints();
  }, [loadComplaints]);

  const handleStartWork = async (id: number) => {
    try {
      setActionLoading(id);
      setError("");
      setSuccessMessage("");

      await startStaffComplaint(id);

      setSuccessMessage("Work started successfully!");
      await loadComplaints(true);
    } catch {
      setError("Unable to start work. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteWork = async (id: number) => {
    const otp = otpValues[id] ?? "";

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setActionLoading(id);
      setError("");
      setSuccessMessage("");

      await completeStaffComplaint(id, otp);

      setOtpValues((previous) => ({
        ...previous,
        [id]: "",
      }));

      setSuccessMessage("Complaint completed successfully!");
      await loadComplaints(true);
    } catch {
      setError("Invalid OTP or unable to complete complaint.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate("/staff-login", { replace: true });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "ASSIGNED":
        return "bg-blue-100 text-blue-700";
      case "IN_PROGRESS":
        return "bg-amber-100 text-amber-700";
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <main className="min-h-screen w-full bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Staff Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and manage your assigned complaints.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <section className="w-full space-y-6 px-4 py-8 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              My Complaints
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complaints assigned to staff members.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadComplaints(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Complaints
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {complaints.length}
            </p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Assigned
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {complaints.filter((item) => item.status === "ASSIGNED").length}
            </p>
          </div>

          <div className="rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              In Progress
            </p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {complaints.filter((item) => item.status === "IN_PROGRESS").length}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {successMessage}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
            Loading complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <ClipboardList
              size={42}
              className="mx-auto text-slate-300"
            />
            <h3 className="mt-4 font-semibold text-slate-800">
              No complaints found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              There are no complaints available right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {complaints.map((complaint) => (
              <article
                key={complaint.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Complaint #{complaint.number}
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {complaint.type.name}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      complaint.status,
                    )}`}
                  >
                    {complaint.status.replace("_", " ")}
                  </span>
                </div>

                <p className="mt-4 leading-6 text-slate-600">
                  {complaint.description}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <UserRound size={16} className="text-slate-400" />
                    {complaint.name}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin size={16} className="text-slate-400" />
                    {complaint.block}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock size={16} className="text-slate-400" />
                    {complaint.preferred_time || "Time not specified"}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <ClipboardList size={16} className="text-slate-400" />
                    {complaint.contact}
                  </div>
                </div>

                {complaint.staff && (
                  <p className="mt-3 text-xs text-slate-500">
                    Assigned to: {complaint.staff.name}
                  </p>
                )}

                {complaint.status === "ASSIGNED" && (
                  <button
                    type="button"
                    disabled={actionLoading === complaint.id}
                    onClick={() => void handleStartWork(complaint.id)}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Play size={17} />
                    {actionLoading === complaint.id
                      ? "Starting..."
                      : "Start Work"}
                  </button>
                )}

                {complaint.status === "IN_PROGRESS" && (
                  <div className="mt-6 space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                    <div>
                      <h4 className="font-semibold text-amber-900">
                        Complete Complaint
                      </h4>
                      <p className="mt-1 text-xs text-amber-800">
                        Enter the 6-digit OTP provided by the resident.
                      </p>
                    </div>

                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpValues[complaint.id] ?? ""}
                      onChange={(event) =>
                        setOtpValues((previous) => ({
                          ...previous,
                          [complaint.id]: event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6),
                        }))
                      }
                      placeholder="Enter completion OTP"
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                    />

                    <button
                      type="button"
                      disabled={actionLoading === complaint.id}
                      onClick={() => void handleCompleteWork(complaint.id)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      <CheckCircle2 size={17} />
                      {actionLoading === complaint.id
                        ? "Completing..."
                        : "Complete Complaint"}
                    </button>
                  </div>
                )}

                {complaint.status === "COMPLETED" && (
                  <div className="mt-6 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
                    <CheckCircle2 size={18} />
                    Complaint completed successfully.
                  </div>
                )}

                {complaint.status === "CANCELLED" && (
                  <div className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    This complaint has been cancelled.
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default StaffComplaints;
