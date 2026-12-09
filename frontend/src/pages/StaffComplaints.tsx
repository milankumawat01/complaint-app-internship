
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
  CalendarDays,
  Eye,
  X,
  ListTodo,
} from "lucide-react";

import {
  getStaffWorkComplaints,
  startStaffComplaint,
  completeStaffComplaint,
  getStaffTasks,
  getStaffTaskById,
  getStaffDashboardSummary,
  type StaffWorkComplaint,
  type StaffTaskAssignment,
  type StaffTaskGroup,
  type StaffDashboardSummary,
} from "@/services/staff.service";

import { clearSession } from "@/lib/auth";

function StaffComplaints() {
  const navigate = useNavigate();

  // ==================== COMPLAINT STATES ====================

  const [complaints, setComplaints] = useState<StaffWorkComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [otpValues, setOtpValues] = useState<Record<number, string>>({});
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  // ==================== TASK STATES ====================

  const [tasks, setTasks] = useState<StaffTaskGroup[]>([]);
  const [taskSummary, setTaskSummary] = useState<StaffDashboardSummary>({
    total: 0,
    pending: 0,
    in_progress: 0,
    done: 0,
  });

  const [taskDate, setTaskDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const [tasksLoading, setTasksLoading] = useState(true);
  const [taskError, setTaskError] = useState("");
  const [selectedTask, setSelectedTask] =
    useState<StaffTaskAssignment | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ==================== LOAD COMPLAINTS ====================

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

  // ==================== LOAD TASKS ====================

  const loadTasks = useCallback(async (date: string) => {
    try {
      setTasksLoading(true);
      setTaskError("");

      const [taskResponse, summaryResponse] = await Promise.all([
        getStaffTasks(date),
        getStaffDashboardSummary(date),
      ]);

      setTasks(taskResponse);
      setTaskSummary(summaryResponse);
    } catch {
      setTaskError("Unable to load tasks. Please try again.");
    } finally {
      setTasksLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    void loadTasks(taskDate);
  }, [loadTasks, taskDate]);

  // ==================== REFRESH ALL ====================

  const handleRefresh = async () => {
    await Promise.all([
      loadComplaints(true),
      loadTasks(taskDate),
    ]);
  };

  // ==================== START COMPLAINT ====================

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

  // ==================== COMPLETE COMPLAINT ====================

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

  // ==================== VIEW TASK DETAILS ====================

  const handleViewTask = async (id: number) => {
    try {
      setDetailLoading(true);
      setTaskError("");

      const response = await getStaffTaskById(id);
      setSelectedTask(response);
    } catch {
      setTaskError("Unable to load task details. Please try again.");
    } finally {
      setDetailLoading(false);
    }
  };

  // ==================== LOGOUT ====================

  const handleLogout = () => {
    clearSession();
    navigate("/staff-login", { replace: true });
  };

  // ==================== STATUS STYLES ====================

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "ASSIGNED":
      case "PENDING":
        return "bg-blue-100 text-blue-700";
      case "IN_PROGRESS":
        return "bg-amber-100 text-amber-700";
      case "COMPLETED":
      case "DONE":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatStatus = (status: string) => {
    return status.replaceAll("_", " ");
  };

  // ==================== UI ====================

  return (
    <main className="min-h-screen w-full bg-slate-50">
      {/* HEADER */}

      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Staff Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and manage your assigned complaints and tasks.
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

      <section className="w-full space-y-10 px-4 py-8 sm:px-8 lg:px-10">

        {/* ==================== MY TASKS ==================== */}

        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <ListTodo className="text-blue-600" size={23} />
                <h2 className="text-xl font-bold text-slate-900">
                  My Tasks
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Tasks assigned to you for the selected date.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label
                htmlFor="task-date"
                className="text-sm font-medium text-slate-600"
              >
                Select Date
              </label>

              <input
                id="task-date"
                type="date"
                value={taskDate}
                onChange={(event) => setTaskDate(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* TASK SUMMARY */}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Total Tasks
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {taskSummary.total}
              </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Pending
              </p>
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {taskSummary.pending}
              </p>
            </div>

            <div className="rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                In Progress
              </p>
              <p className="mt-2 text-3xl font-bold text-amber-600">
                {taskSummary.in_progress}
              </p>
            </div>

            <div className="rounded-xl border border-green-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Completed
              </p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {taskSummary.done}
              </p>
            </div>
          </div>

          {taskError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} />
              {taskError}
            </div>
          )}

          {/* TASK LIST */}

          {tasksLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <ClipboardList
                size={42}
                className="mx-auto text-slate-300"
              />
              <h3 className="mt-4 font-semibold text-slate-800">
                No tasks found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                No tasks are assigned for this date.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {tasks.map((group, index) => (
                <div
                  key={`${group.time_slot.id}-${index}`}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
                    <Clock className="text-blue-600" size={19} />
                    <h3 className="font-semibold text-slate-800">
                      {group.time_slot.label}
                    </h3>
                    <span className="ml-auto rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      {group.tasks.length} Tasks
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {group.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-slate-900">
                              {task.template.name}
                            </h4>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                task.status,
                              )}`}
                            >
                              {formatStatus(task.status)}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                            <span className="flex items-center gap-1.5">
                              <MapPin size={15} />
                              {task.location.name}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <UserRound size={15} />
                              {task.sub_location?.name || "No sub-location"}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <CalendarDays size={15} />
                              {task.date}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleViewTask(task.id)}
                          disabled={detailLoading}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ==================== MY COMPLAINTS ==================== */}

        <div className="space-y-6 border-t border-slate-200 pt-8">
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
              onClick={() => void handleRefresh()}
              disabled={refreshing || tasksLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* COMPLAINT SUMMARY */}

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

          {/* COMPLAINT LIST */}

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
                      {formatStatus(complaint.status)}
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
        </div>
      </section>

      {/* ==================== TASK DETAIL MODAL ==================== */}

      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-detail-title"
            className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Task #{selectedTask.id}
                </p>
                <h2
                  id="task-detail-title"
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  Task Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                aria-label="Close task details"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Task Template
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedTask.template.name}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Location
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedTask.location.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Sub-location
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedTask.sub_location?.name || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Staff
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedTask.staff.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Time Slot
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedTask.time_slot.label}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Date
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {selectedTask.date}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Status
                  </p>
                  <span
                    className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      selectedTask.status,
                    )}`}
                  >
                    {formatStatus(selectedTask.status)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTask(null)}
              className="mt-7 w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {detailLoading && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/30">
          <div className="rounded-xl bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-lg">
            Loading task details...
          </div>
        </div>
      )}
    </main>
  );
}

export default StaffComplaints;
