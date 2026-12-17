
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  getAdminDashboard,
  type AdminDashboardData,
} from "@/services/dashboard.service";

const complaintStatuses = [
  {
    key: "PENDING",
    label: "Pending",
    color: "bg-amber-500",
    lightColor: "bg-amber-50",
    textColor: "text-amber-700",
  },
  {
    key: "ASSIGNED",
    label: "Assigned",
    color: "bg-blue-500",
    lightColor: "bg-blue-50",
    textColor: "text-blue-700",
  },
  {
    key: "IN_PROGRESS",
    label: "In Progress",
    color: "bg-violet-500",
    lightColor: "bg-violet-50",
    textColor: "text-violet-700",
  },
  {
    key: "COMPLETED",
    label: "Completed",
    color: "bg-emerald-500",
    lightColor: "bg-emerald-50",
    textColor: "text-emerald-700",
  },
  {
    key: "CANCELLED",
    label: "Cancelled",
    color: "bg-red-500",
    lightColor: "bg-red-50",
    textColor: "text-red-700",
  },
] as const;

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            {value}
          </h2>
          <p className="mt-2 text-sm text-gray-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${iconClass}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getAdminDashboard();
      setDashboard(data);
    } catch {
      setError("Dashboard data load nahi ho saka. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const totalComplaints = dashboard
    ? Object.values(dashboard.complaints).reduce(
        (total, count) => total + count,
        0,
      )
    : 0;

  const completionPercent = Math.min(
    100,
    Math.max(0, dashboard?.tasks_today.percent ?? 0),
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <RefreshCw className="animate-spin" size={22} />
          <span className="font-medium">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-700">
          <AlertTriangle size={22} />
          <p className="font-medium">{error}</p>
        </div>

        <button
          onClick={() => void loadDashboard()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboard) {
    return null;
  }

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of complaints, tasks, staff and inventory.
          </p>
        </div>

        <button
          onClick={() => void loadDashboard(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Complaints"
          value={totalComplaints}
          description="All complaint records"
          icon={ClipboardList}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Tasks Completed Today"
          value={`${dashboard.tasks_today.done}/${dashboard.tasks_today.total}`}
          description={`${completionPercent}% completion rate`}
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Average AI Score"
          value={`${dashboard.avg_ai_score}%`}
          description="Average task AI evaluation"
          icon={Activity}
          iconClass="bg-violet-50 text-violet-600"
        />

        <StatCard
          title="Low Stock Items"
          value={dashboard.low_stock_count}
          description="Products requiring attention"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Charts and Task Progress */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Complaints by Status */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Complaints by Status
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Distribution of all complaints
              </p>
            </div>

            <div className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700">
              {totalComplaints} Total
            </div>
          </div>

          <div className="mt-7 space-y-5">
            {complaintStatuses.map((status) => {
              const count = dashboard.complaints[status.key];
              const percentage =
                totalComplaints > 0 ? (count / totalComplaints) * 100 : 0;

              return (
                <div key={status.key}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${status.color}`}
                      />
                      <span className="text-sm font-medium text-gray-700">
                        {status.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900">
                        {count}
                      </span>
                      <span className="w-12 text-right text-xs text-gray-500">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${status.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Task Completion */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Task Completion
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Today's execution progress
            </p>
          </div>

          <div className="mt-7 flex flex-col items-center">
            <div
              className="relative flex h-48 w-48 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#2563eb ${completionPercent * 3.6}deg, #e5e7eb 0deg)`,
              }}
            >
              <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-4xl font-bold text-gray-900">
                  {completionPercent}%
                </span>
                <span className="mt-1 text-xs font-medium text-gray-500">
                  Completed
                </span>
              </div>
            </div>

            <div className="mt-7 grid w-full grid-cols-2 gap-3">
              <div className="rounded-lg bg-emerald-50 p-3 text-center">
                <p className="text-xl font-bold text-emerald-700">
                  {dashboard.tasks_today.done}
                </p>
                <p className="mt-1 text-xs text-emerald-700">Completed</p>
              </div>

              <div className="rounded-lg bg-gray-100 p-3 text-center">
                <p className="text-xl font-bold text-gray-700">
                  {Math.max(
                    0,
                    dashboard.tasks_today.total - dashboard.tasks_today.done,
                  )}
                </p>
                <p className="mt-1 text-xs text-gray-600">Remaining</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* AI Score and Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-50 p-2.5 text-violet-600">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                AI Performance
              </h2>
              <p className="text-sm text-gray-500">
                Average AI evaluation score
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-gray-900">
                {dashboard.avg_ai_score}
                <span className="text-xl text-gray-500">/100</span>
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Overall evaluation score
              </p>
            </div>

            <div className="rounded-lg bg-violet-50 p-3 text-violet-700">
              <TrendingUp size={25} />
            </div>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-violet-500"
              style={{
                width: `${Math.min(100, Math.max(0, dashboard.avg_ai_score))}%`,
              }}
            />
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Inventory Alert
                </h2>
                <p className="text-sm text-gray-500">
                  Low stock summary
                </p>
              </div>
            </div>

            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
              {dashboard.low_stock_count} Items
            </span>
          </div>

          <div className="mt-6 rounded-lg bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 shrink-0 text-amber-600"
                size={20}
              />
              <div>
                <p className="font-semibold text-amber-900">
                  Stock needs attention
                </p>
                <p className="mt-1 text-sm text-amber-800">
                  {dashboard.low_stock_count > 0
                    ? `${dashboard.low_stock_count} products are running low on stock. Check the inventory section to review them.`
                    : "All products are currently above their low-stock threshold."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Top Staff */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Top Performing Staff
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Staff ranked by completed tasks
            </p>
          </div>

          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <Users size={21} />
          </div>
        </div>

        {dashboard.top_staff.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            No staff performance data available.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[400px] text-left">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-4 py-3 font-semibold">Rank</th>
                  <th className="px-4 py-3 font-semibold">Staff Member</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Completed Tasks
                  </th>
                </tr>
              </thead>

              <tbody>
                {[...dashboard.top_staff]
                  .sort((a, b) => b.done - a.done)
                  .map((staff, index) => (
                    <tr
                      key={staff.id}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-4">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                          #{index + 1}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700">
                            {staff.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-gray-800">
                            {staff.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <span className="inline-flex items-center gap-2 font-bold text-emerald-700">
                          <CheckCircle2 size={16} />
                          {staff.done}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        <Clock size={14} />
        Dashboard data is loaded from the admin dashboard API.
      </div>
    </div>
  );
}

export default AdminDashboard;
