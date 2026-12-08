
import { useState, type FormEvent } from "react";
import {
  Search,
  ClipboardList,
  CheckCircle2,
  Clock,
  CircleX,
  FileText,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  trackComplaint,
  type ComplaintTrackingResponse,
} from "@/services/complaints.service";
import { getApiErrorMessage } from "@/utils/apiError";
import type { ComplaintStatus } from "@/types/complaint.types";

const statusSteps: {
  status: ComplaintStatus;
  label: string;
  description: string;
}[] = [
  {
    status: "PENDING",
    label: "Complaint Submitted",
    description: "Your complaint has been successfully submitted.",
  },
  {
    status: "ASSIGNED",
    label: "Staff Assigned",
    description: "A staff member has been assigned to your complaint.",
  },
  {
    status: "IN_PROGRESS",
    label: "Work in Progress",
    description: "Your complaint is currently being addressed.",
  },
  {
    status: "COMPLETED",
    label: "Complaint Completed",
    description: "Your complaint has been resolved successfully.",
  },
];

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusLabel(status: ComplaintStatus) {
  return status.replaceAll("_", " ");
}

function TrackComplaint() {
  const [number, setNumber] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<ComplaintTrackingResponse | null>(null);

  async function handleTrackComplaint(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!number.trim()) {
      setError("Please enter your complaint number.");
      return;
    }

    if (!/^\d{10}$/.test(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);

      const response = await trackComplaint(
        number.trim(),
        mobile,
      );

      setResult(response);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const isCancelled = result?.status === "CANCELLED";

  const currentStep = result
    ? statusSteps.findIndex(
        (step) => step.status === result.status,
      )
    : -1;

  const history = result?.history ?? [];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <ClipboardList size={32} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Track Your Complaint
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            Enter your complaint number and registered mobile
            number to check the latest status of your complaint.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Search size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Complaint Details
              </h2>
              <p className="text-sm text-slate-500">
                Provide the details used while submitting your complaint.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleTrackComplaint}
            className="space-y-5"
          >
            <div>
              <label
                htmlFor="complaintNumber"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Complaint Number
              </label>

              <input
                id="complaintNumber"
                type="text"
                value={number}
                onChange={(event) =>
                  setNumber(event.target.value)
                }
                placeholder="Enter complaint number"
                className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="mobile"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Registered Mobile Number
              </label>

              <input
                id="mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(event) =>
                  setMobile(
                    event.target.value.replace(/\D/g, ""),
                  )
                }
                placeholder="Enter 10-digit mobile number"
                className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full bg-blue-600 text-white hover:bg-blue-700"
            >
              {loading ? (
                "Tracking Complaint..."
              ) : (
                <>
                  <Search size={18} className="mr-2" />
                  Track Complaint
                </>
              )}
            </Button>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
            >
              {error}
            </div>
          )}
        </section>

        {result && (
          <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">
                    Complaint Number
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    #{result.number}
                  </h2>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-semibold ${
                    isCancelled
                      ? "bg-red-100 text-red-700"
                      : result.status === "COMPLETED"
                        ? "bg-green-100 text-green-700"
                        : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {getStatusLabel(result.status)}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-slate-900">
                  Complaint Progress
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Follow the progress of your complaint below.
                </p>
              </div>

              {isCancelled ? (
                <div className="flex gap-4 rounded-xl border border-red-200 bg-red-50 p-5">
                  <CircleX
                    className="shrink-0 text-red-600"
                    size={28}
                  />

                  <div>
                    <h4 className="font-semibold text-red-800">
                      Complaint Cancelled
                    </h4>
                    <p className="mt-1 text-sm text-red-700">
                      This complaint has been cancelled.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-0">
                  {statusSteps.map((step, index) => {
                    const completed = index <= currentStep;
                    const isCurrent = index === currentStep;

                    return (
                      <div
                        key={step.status}
                        className="relative flex gap-4 pb-8 last:pb-0"
                      >
                        {index !== statusSteps.length - 1 && (
                          <div
                            className={`absolute left-4 top-9 h-full w-0.5 ${
                              index < currentStep
                                ? "bg-green-500"
                                : "bg-slate-200"
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            completed
                              ? "bg-green-100 text-green-600"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 size={21} />
                          ) : (
                            <Clock size={20} />
                          )}
                        </div>

                        <div className="pt-1">
                          <h4
                            className={`font-semibold ${
                              isCurrent
                                ? "text-blue-700"
                                : completed
                                  ? "text-slate-900"
                                  : "text-slate-400"
                            }`}
                          >
                            {step.label}
                            {isCurrent && (
                              <span className="ml-2 rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">
                                Current
                              </span>
                            )}
                          </h4>

                          <p className="mt-1 text-sm text-slate-500">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-10 border-t border-slate-200 pt-6">
                <h3 className="mb-5 flex items-center gap-2 font-semibold text-slate-900">
                  <FileText size={19} className="text-blue-600" />
                  Status History
                </h3>

                {history.length > 0 ? (
                  <div className="space-y-4">
                    {history.map((entry, index) => (
                      <div
                        key={`${entry.status}-${entry.created_at}-${index}`}
                        className="rounded-lg border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-800">
                            {getStatusLabel(entry.status)}
                          </span>

                          <span className="text-xs text-slate-500">
                            {formatDate(entry.created_at)}
                          </span>
                        </div>

                        {entry.note && (
                          <p className="mt-2 text-sm text-slate-600">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                    No additional status history is available yet.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <ShieldCheck
            size={21}
            className="mt-0.5 shrink-0 text-blue-600"
          />

          <p className="text-sm leading-6 text-blue-800">
            Your complaint details are protected. Please use the
            mobile number registered with your complaint to view
            its status.
          </p>
        </div>
      </div>
    </main>
  );
}

export default TrackComplaint;
