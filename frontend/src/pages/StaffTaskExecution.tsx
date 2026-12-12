
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  Play,
  Upload,
  AlertCircle,
} from "lucide-react";

import {
  completeTaskExecution,
  startTaskExecution,
  uploadTaskExecutionImage,
  type StaffTaskExecution,
} from "@/services/executions.service";

import {
  getStaffTaskById,
  type StaffTaskAssignment,
} from "@/services/staff.service";

import type { TaskImageType } from "@/types/execution.types";

function StaffTaskExecutionPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [task, setTask] = useState<StaffTaskAssignment | null>(null);
  const [execution, setExecution] = useState<StaffTaskExecution | null>(null);

  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);

  const [beforePreview, setBeforePreview] = useState("");
  const [afterPreview, setAfterPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [uploading, setUploading] = useState<TaskImageType | null>(null);
  const [completing, setCompleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load assigned task
  useEffect(() => {
    let active = true;

    const loadTask = async () => {
      try {
        setLoading(true);
        setError("");

        const taskId = Number(id);

        if (!Number.isInteger(taskId) || taskId <= 0) {
          throw new Error("Invalid task ID.");
        }

        const response = await getStaffTaskById(taskId);

        if (active) {
          setTask(response);
        }
      } catch {
        if (active) {
          setError("Unable to load task details. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadTask();

    return () => {
      active = false;
    };
  }, [id]);

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      if (beforePreview) {
        URL.revokeObjectURL(beforePreview);
      }

      if (afterPreview) {
        URL.revokeObjectURL(afterPreview);
      }
    };
  }, [beforePreview, afterPreview]);

  // Handle image selection
  const handleFileChange = (
    type: TaskImageType,
    file: File | undefined,
  ) => {
    setError("");
    setSuccess("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "BEFORE") {
      setBeforeFile(file);
      setBeforePreview(preview);
    } else {
      setAfterFile(file);
      setAfterPreview(preview);
    }
  };

  // Start task execution with complete assignment details
  const handleStartExecution = async () => {
    if (!task) return;

    try {
      setStarting(true);
      setError("");
      setSuccess("");

      // Pass complete task instead of only task.id.
      // This allows the execution record to retain staff,
      // template, location, sub-location, time slot and date.
      const response = await startTaskExecution(task);

      setExecution(response);
      setSuccess("Task execution started. Upload both photos.");
    } catch {
      setError("Unable to start task execution. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  // Upload before/after photo
  const handleUpload = async (type: TaskImageType) => {
    if (!execution) return;

    const file = type === "BEFORE" ? beforeFile : afterFile;

    if (!file) {
      setError(`Please select the ${type.toLowerCase()} photo first.`);
      return;
    }

    try {
      setUploading(type);
      setError("");
      setSuccess("");

      const uploadedImage = await uploadTaskExecutionImage(
        execution.id,
        {
          file,
          type,
        },
      );

      setExecution((previous) => {
        if (!previous) return previous;

        const remainingImages = previous.images.filter(
          (image) => image.type !== type,
        );

        return {
          ...previous,
          images: [...remainingImages, uploadedImage],
        };
      });

      setSuccess(
        `${type === "BEFORE" ? "Before" : "After"} photo uploaded successfully!`,
      );
    } catch {
      setError("Photo upload failed. Please try again.");
    } finally {
      setUploading(null);
    }
  };

  const hasBeforePhoto = execution?.images.some(
    (image) => image.type === "BEFORE",
  );

  const hasAfterPhoto = execution?.images.some(
    (image) => image.type === "AFTER",
  );

  // Complete task execution
  const handleComplete = async () => {
    if (!execution) return;

    if (!hasBeforePhoto || !hasAfterPhoto) {
      setError("Please upload both Before and After photos first.");
      return;
    }

    try {
      setCompleting(true);
      setError("");
      setSuccess("");

      await completeTaskExecution(execution.id);

      setSuccess("Task completed successfully!");

      setTimeout(() => {
        navigate("/staff/complaints");
      }, 1200);
    } catch {
      setError("Unable to complete task. Please try again.");
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="animate-spin" size={22} />
          Loading task details...
        </div>
      </main>
    );
  }

  if (!task) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={40} />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Task not found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "Unable to find this assigned task."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/staff/complaints")}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <button
              type="button"
              onClick={() => navigate("/staff/complaints")}
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold text-slate-900">
              Task Execution
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Start your task and upload before and after photos.
            </p>
          </div>
        </div>
      </header>

      <section className="w-full space-y-6 px-4 py-8 sm:px-8">
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* TASK DETAILS */}

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <ClipboardList className="text-blue-600" size={24} />

            <h2 className="text-lg font-bold text-slate-900">
              Assigned Task Details
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Task</p>
              <p className="mt-1 font-semibold text-slate-900">
                {task.template.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Staff</p>
              <p className="mt-1 font-semibold text-slate-900">
                {task.staff?.name || "Assigned Staff"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Location</p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                <MapPin size={16} />
                {task.location.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Sub-location
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {task.sub_location?.name || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Time Slot</p>
              <p className="mt-1 font-semibold text-slate-900">
                {task.time_slot.label}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Date</p>
              <p className="mt-1 font-semibold text-slate-900">
                {task.date}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Status</p>
              <p className="mt-1 font-semibold text-slate-900">
                {task.status.replaceAll("_", " ")}
              </p>
            </div>
          </div>

          {!execution && (
            <button
              type="button"
              onClick={() => void handleStartExecution()}
              disabled={starting}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
            >
              {starting ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Play size={18} />
              )}

              {starting ? "Starting Task..." : "Start Execution"}
            </button>
          )}
        </div>

        {/* PHOTO UPLOAD SECTION */}

        {execution && (
          <>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Upload Task Photos
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Upload one photo before starting the work and one after
                completing the work.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* BEFORE PHOTO */}

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Before Photo
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Photo before starting work
                    </p>
                  </div>

                  {hasBeforePhoto && (
                    <CheckCircle2 className="text-green-600" size={24} />
                  )}
                </div>

                {beforePreview ? (
                  <img
                    src={beforePreview}
                    alt="Before task preview"
                    className="mt-5 h-64 w-full rounded-lg border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="mt-5 flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <Camera size={42} />

                    <p className="mt-3 text-sm">
                      Select your before photo
                    </p>
                  </div>
                )}

                <label className="mt-5 block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Choose Image
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(event) =>
                      handleFileChange("BEFORE", event.target.files?.[0])
                    }
                    className="block w-full cursor-pointer rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => void handleUpload("BEFORE")}
                  disabled={!beforeFile || uploading !== null}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading === "BEFORE" ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Upload size={18} />
                  )}

                  {uploading === "BEFORE"
                    ? "Uploading..."
                    : "Upload Before Photo"}
                </button>

                {hasBeforePhoto && (
                  <p className="mt-3 text-center text-sm font-medium text-green-700">
                    Before photo uploaded
                  </p>
                )}
              </div>

              {/* AFTER PHOTO */}

              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      After Photo
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Photo after completing work
                    </p>
                  </div>

                  {hasAfterPhoto && (
                    <CheckCircle2 className="text-green-600" size={24} />
                  )}
                </div>

                {afterPreview ? (
                  <img
                    src={afterPreview}
                    alt="After task preview"
                    className="mt-5 h-64 w-full rounded-lg border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="mt-5 flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <Camera size={42} />

                    <p className="mt-3 text-sm">
                      Select your after photo
                    </p>
                  </div>
                )}

                <label className="mt-5 block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Choose Image
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(event) =>
                      handleFileChange("AFTER", event.target.files?.[0])
                    }
                    className="block w-full cursor-pointer rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => void handleUpload("AFTER")}
                  disabled={!afterFile || uploading !== null}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading === "AFTER" ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Upload size={18} />
                  )}

                  {uploading === "AFTER"
                    ? "Uploading..."
                    : "Upload After Photo"}
                </button>

                {hasAfterPhoto && (
                  <p className="mt-3 text-center text-sm font-medium text-green-700">
                    After photo uploaded
                  </p>
                )}
              </div>
            </div>

            {/* COMPLETE TASK */}

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Complete Task
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Both photos must be uploaded before you can complete this task.
              </p>

              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span
                  className={
                    hasBeforePhoto ? "text-green-700" : "text-slate-500"
                  }
                >
                  {hasBeforePhoto ? "✓" : "○"} Before photo
                </span>

                <span
                  className={
                    hasAfterPhoto ? "text-green-700" : "text-slate-500"
                  }
                >
                  {hasAfterPhoto ? "✓" : "○"} After photo
                </span>
              </div>

              <button
                type="button"
                onClick={() => void handleComplete()}
                disabled={!hasBeforePhoto || !hasAfterPhoto || completing}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {completing ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}

                {completing ? "Completing Task..." : "Complete Task"}
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default StaffTaskExecutionPage;
