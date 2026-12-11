
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  User,
  ClipboardList,
  Clock,
  Image as ImageIcon,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Brain,
  Check,
  X,
  RefreshCw,
} from "lucide-react";

import {
  getTaskExecution,
  approveTaskExecution,
  reopenTaskExecution,
  rescoreTaskExecution,
} from "@/services/executions.service";

import type {
  TaskExecution,
  TaskExecutionStatus,
  TaskImage,
} from "@/types/execution.types";

type ActionType = "approve" | "reject" | "rescore" | null;

const formatDate = (value: string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatStatus = (status: TaskExecutionStatus) =>
  status.replaceAll("_", " ");

const getStatusClasses = (status: TaskExecutionStatus) => {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-700";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-700";
    case "REVIEW":
      return "bg-yellow-100 text-yellow-700";
    case "REJECTED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-gray-500">
        <Icon size={17} className="shrink-0" />
        <span className="text-sm">{label}</span>
      </div>

      <p className="break-words font-semibold text-gray-900">
        {value}
      </p>
    </div>
  );
}

function PhotoCard({
  title,
  image,
}: {
  title: string;
  image?: TaskImage;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = Boolean(image?.url) && !imageFailed;

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="border-b border-gray-200 px-4 py-3">
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>

      {showImage && image ? (
        <img
          src={image.url}
          alt={title}
          loading="lazy"
          className="h-56 w-full bg-gray-100 object-contain sm:h-72"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="flex h-56 flex-col items-center justify-center gap-2 bg-gray-50 px-4 text-center text-gray-400 sm:h-72">
          <ImageIcon size={36} />

          <p className="text-sm">
            {image
              ? "Unable to load image."
              : `No ${title.toLowerCase()} available.`}
          </p>
        </div>
      )}

      {image && (
        <div className="space-y-2 border-t border-gray-100 p-4 text-sm text-gray-600">
          <p className="break-words">
            <span className="font-medium text-gray-800">
              Uploaded:
            </span>{" "}
            {formatDate(image.created_at ?? null)}
          </p>

          <p className="break-words">
            <span className="font-medium text-gray-800">
              Latitude:
            </span>{" "}
            {image.latitude ?? "N/A"}
          </p>

          <p className="break-words">
            <span className="font-medium text-gray-800">
              Longitude:
            </span>{" "}
            {image.longitude ?? "N/A"}
          </p>

          <p className="break-words">
            <span className="font-medium text-gray-800">
              Distance:
            </span>{" "}
            {image.distance_m != null
              ? `${image.distance_m} m`
              : "N/A"}
          </p>
        </div>
      )}
    </div>
  );
}

export default function AdminExecutionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [execution, setExecution] = useState<TaskExecution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [actionType, setActionType] = useState<ActionType>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [reason, setReason] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Load execution details
  useEffect(() => {
    let isMounted = true;

    const loadExecution = async () => {
      if (!id || !/^\d+$/.test(id) || Number(id) <= 0) {
        setError("Invalid execution ID.");
        setExecution(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getTaskExecution(Number(id));

        if (isMounted) {
          setExecution(response);
        }
      } catch (err) {
        console.error("Failed to load execution:", err);

        if (isMounted) {
          setExecution(null);
          setError(
            "Unable to load execution details. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadExecution();

    return () => {
      isMounted = false;
    };
  }, [id, reloadKey]);

  const closeActionDialog = () => {
    if (actionLoading) return;

    setActionType(null);
    setReason("");
  };

  // Approve, reject and rescore actions
  const handleAction = async () => {
    if (!execution || !actionType || actionLoading) return;

    if (actionType === "reject" && !reason.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter a reason before rejecting this execution.",
      });
      return;
    }

    try {
      setActionLoading(true);
      setFeedback(null);

      let updatedExecution: TaskExecution;

      if (actionType === "approve") {
        updatedExecution = await approveTaskExecution(execution.id);
      } else if (actionType === "reject") {
        updatedExecution = await reopenTaskExecution(
          execution.id,
          reason.trim(),
        );
      } else {
        updatedExecution = await rescoreTaskExecution(execution.id);
      }

      setExecution(updatedExecution);

      const successMessage =
        actionType === "approve"
          ? "Execution approved successfully."
          : actionType === "reject"
            ? "Execution rejected successfully."
            : "AI rescore requested successfully.";

      setFeedback({
        type: "success",
        message: successMessage,
      });

      setActionType(null);
      setReason("");
    } catch (err) {
      console.error("Execution action failed:", err);

      setFeedback({
        type: "error",
        message: "Action failed. Please try again.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center p-4">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2
            className="animate-spin text-blue-600"
            size={24}
          />
          <span className="text-sm sm:text-base">
            Loading execution details...
          </span>
        </div>
      </div>
    );
  }

  // Error and not found state
  if (error || !execution) {
    return (
      <div className="w-full space-y-5 p-4 md:p-6">
        <button
          onClick={() => navigate("/admin/executions")}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back to Executions
        </button>

        <div className="flex flex-col gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 sm:flex-row sm:items-center sm:p-5">
          <AlertCircle size={24} className="shrink-0" />

          <p className="text-sm sm:text-base">
            {error || "Execution not found."}
          </p>
        </div>

        {error && error !== "Invalid execution ID." && (
          <button
            onClick={() => setReloadKey((previous) => previous + 1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        )}
      </div>
    );
  }

  const beforeImage = execution.images?.find(
    (image) => image.type === "BEFORE",
  );

  const afterImage = execution.images?.find(
    (image) => image.type === "AFTER",
  );

  const aiDetails = execution.ai;

  const canReview =
    execution.status === "REVIEW" ||
    execution.status === "PENDING";

  return (
    <div className="w-full space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <button
            onClick={() => navigate("/admin/executions")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            <ArrowLeft size={18} />
            Back to Executions
          </button>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Execution Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Execution ID: #{execution.id}
          </p>
        </div>

        <span
          className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusClasses(
            execution.status,
          )}`}
        >
          {formatStatus(execution.status)}
        </span>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            feedback.type === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 size={20} className="shrink-0" />
          ) : (
            <AlertCircle size={20} className="shrink-0" />
          )}

          <p className="min-w-0 flex-1 text-sm font-medium">
            {feedback.message}
          </p>

          <button
            onClick={() => setFeedback(null)}
            className="shrink-0 rounded p-1 hover:bg-black/5"
            aria-label="Dismiss message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Execution Actions */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Review Actions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review the execution and take the appropriate action.
          </p>
        </div>

        {canReview ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              onClick={() => setActionType("approve")}
              disabled={actionLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Check size={17} />
              Approve Execution
            </button>

            <button
              onClick={() => setActionType("reject")}
              disabled={actionLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <X size={17} />
              Reject Execution
            </button>

            <button
              onClick={() => setActionType("rescore")}
              disabled={actionLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <RefreshCw size={17} />
              Rescore AI
            </button>
          </div>
        ) : (
          <p className="rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-600">
            No review actions are available for this execution in its current
            status.
          </p>
        )}
      </section>

      {/* Assignment Information */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ClipboardList size={20} className="shrink-0 text-gray-600" />

          <h2 className="text-lg font-semibold text-gray-900">
            Assignment Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <InfoCard
            icon={ClipboardList}
            label="Task Template"
            value={execution.assignment?.template?.name || "N/A"}
          />

          <InfoCard
            icon={User}
            label="Staff Member"
            value={execution.staff?.name || "N/A"}
          />

          <InfoCard
            icon={CalendarDays}
            label="Assignment Date"
            value={execution.assignment?.date || "N/A"}
          />

          <InfoCard
            icon={ClipboardList}
            label="Assignment ID"
            value={String(execution.assignment?.id ?? "N/A")}
          />
        </div>
      </section>

      {/* Execution Timeline */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock size={20} className="shrink-0 text-gray-600" />

          <h2 className="text-lg font-semibold text-gray-900">
            Execution Timeline
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoCard
            icon={Clock}
            label="Started At"
            value={formatDate(execution.started_at)}
          />

          <InfoCard
            icon={CheckCircle2}
            label="Completed At"
            value={formatDate(execution.completed_at)}
          />
        </div>
      </section>

      {/* Execution Photos */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ImageIcon size={20} className="shrink-0 text-gray-600" />

          <h2 className="text-lg font-semibold text-gray-900">
            Execution Photos
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <PhotoCard title="Before Image" image={beforeImage} />
          <PhotoCard title="After Image" image={afterImage} />
        </div>
      </section>

      {/* AI Review */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Brain size={20} className="shrink-0 text-gray-600" />

          <h2 className="text-lg font-semibold text-gray-900">
            AI Review
          </h2>
        </div>

        {aiDetails ? (
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-500">AI Score</p>

                <p className="mt-1 text-3xl font-bold text-gray-900">
                  {aiDetails.score ?? "N/A"}

                  {aiDetails.score != null && (
                    <span className="text-lg font-medium text-gray-400">
                      /100
                    </span>
                  )}
                </p>
              </div>

              <span className="w-fit rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                {aiDetails.status || "Not available"}
              </span>
            </div>

            <div className="mb-4">
              <h3 className="mb-2 font-semibold text-gray-900">
                AI Summary
              </h3>

              <p className="break-words rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                {aiDetails.summary || "No AI summary available."}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-500">Review Rule</p>

                <p className="mt-1 break-words font-semibold text-gray-900">
                  {aiDetails.rule?.name || "No review rule available."}
                </p>
              </div>

              <div className="min-w-0 rounded-lg border border-gray-200 p-4">
                <p className="text-sm text-gray-500">Rule Action</p>

                <p className="mt-1 break-words font-semibold text-gray-900">
                  {aiDetails.rule?.action
                    ? aiDetails.rule.action.replaceAll("_", " ")
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
            <AlertCircle
              size={20}
              className="shrink-0 text-gray-500"
            />

            <p className="text-sm leading-6 text-gray-600">
              AI review is not available for this execution.
            </p>
          </div>
        )}
      </section>

      {/* Action Confirmation Dialog */}
      {actionType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeActionDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="action-dialog-title"
            className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6"
          >
            <h2
              id="action-dialog-title"
              className="text-xl font-bold text-gray-900"
            >
              {actionType === "approve"
                ? "Approve Execution?"
                : actionType === "reject"
                  ? "Reject Execution?"
                  : "Rescore AI?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {actionType === "approve"
                ? "Are you sure you want to approve this execution? Its status will change to COMPLETED."
                : actionType === "reject"
                  ? "Please provide a reason for rejecting this execution."
                  : "Are you sure you want to request a new AI score? The AI review status will change to PENDING."}
            </p>

            {actionType === "reject" && (
              <div className="mt-4">
                <label
                  htmlFor="rejection-reason"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Rejection Reason *
                </label>

                <textarea
                  id="rejection-reason"
                  rows={4}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Enter reason for rejecting this execution..."
                  className="w-full resize-y rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={closeActionDialog}
                disabled={actionLoading}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                onClick={handleAction}
                disabled={
                  actionLoading ||
                  (actionType === "reject" && !reason.trim())
                }
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${
                  actionType === "approve"
                    ? "bg-green-600 hover:bg-green-700"
                    : actionType === "reject"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {actionLoading && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {actionLoading
                  ? "Processing..."
                  : actionType === "approve"
                    ? "Confirm Approve"
                    : actionType === "reject"
                      ? "Confirm Reject"
                      : "Confirm Rescore"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
