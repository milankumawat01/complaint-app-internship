
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  UserRound,
  Star,
} from "lucide-react";

import {
  getResidentComplaintById,
  rateResidentComplaint,
} from "@/services/resident.service";

import type {
  ComplaintStatus,
  ResidentComplaintDetail as ResidentComplaintDetailType,
} from "@/types/complaint.types";

const formatStatus = (status: ComplaintStatus) => {
  const labels: Record<ComplaintStatus, string> = {
    PENDING: "Pending",
    ASSIGNED: "Assigned",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };

  return labels[status];
};

const statusStyles: Record<ComplaintStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ASSIGNED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-violet-100 text-violet-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const formatDate = (value: string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function ResidentComplaintDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [complaint, setComplaint] =
    useState<ResidentComplaintDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [ratingStars, setRatingStars] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingError, setRatingError] = useState("");

  useEffect(() => {
    const loadComplaint = async () => {
      const complaintId = Number(id);

      if (!id || !Number.isInteger(complaintId) || complaintId <= 0) {
        setError("Invalid complaint ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getResidentComplaintById(complaintId);
        setComplaint(response);
      } catch (err) {
        console.error("Failed to load complaint details:", err);
        setError("Unable to load complaint details. Complaint may not exist.");
      } finally {
        setLoading(false);
      }
    };

    void loadComplaint();
  }, [id]);

  const handleSubmitRating = async () => {
    if (!complaint || ratingStars < 1 || ratingStars > 5) {
      setRatingError("Please select a rating from 1 to 5 stars.");
      return;
    }

    if (complaint.status !== "COMPLETED" || complaint.rating !== null) {
      setRatingError("This complaint cannot be rated.");
      return;
    }

    try {
      setRatingSubmitting(true);
      setRatingError("");

      const response = await rateResidentComplaint(
        complaint.id,
        ratingStars,
        ratingComment.trim(),
      );

      setComplaint({
        ...complaint,
        rating: response.stars,
      });
    } catch (err) {
      console.error("Rating submission failed:", err);
      setRatingError("Unable to submit rating. Please try again.");
    } finally {
      setRatingSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-none animate-pulse space-y-5">
          <div className="h-8 w-52 rounded bg-slate-200" />
          <div className="h-48 rounded-xl bg-white" />
          <div className="h-64 rounded-xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full rounded-xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={36} />

          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Complaint Not Found
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            {error || "The requested complaint could not be found."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/resident/complaints")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to My Complaints
          </button>
        </div>
      </div>
    );
  }

  const timeline = [
    {
      status: "PENDING" as ComplaintStatus,
      date: complaint.created_at,
      note: "Complaint submitted successfully.",
    },
    ...complaint.history.map((entry) => ({
      status: entry.to_status,
      date: entry.created_at,
      note: entry.note || `${formatStatus(entry.to_status)} status updated.`,
    })),
  ];

  if (timeline[timeline.length - 1]?.status !== complaint.status) {
    timeline.push({
      status: complaint.status,
      date:
        complaint.status === "IN_PROGRESS"
          ? complaint.started_at || complaint.created_at
          : complaint.status === "COMPLETED"
            ? complaint.completed_at || complaint.created_at
            : complaint.created_at,
      note: `Current status: ${formatStatus(complaint.status)}.`,
    });
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-none space-y-7">

        {/* Header */}
        <div>
          <button
            type="button"
            onClick={() => navigate("/resident/complaints")}
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
          >
            <ArrowLeft size={17} />
            Back to My Complaints
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                <ClipboardList size={17} />
                Resident Dashboard
              </div>

              <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                Complaint Details
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Track the details and progress of your complaint.
              </p>
            </div>

            <span
              className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${statusStyles[complaint.status]}`}
            >
              {formatStatus(complaint.status)}
            </span>
          </div>
        </div>

        {/* Complaint Information */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-slate-500">Complaint Number</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                #{complaint.number}
              </h2>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={17} />
              Submitted: {formatDate(complaint.created_at)}
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Complaint Type
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {complaint.type.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Resident Name
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {complaint.resident_name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Location / Block
              </p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                <MapPin size={16} className="text-slate-400" />
                {complaint.block}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Preferred Time
              </p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                <Clock3 size={16} className="text-slate-400" />
                {complaint.preferred_time || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Assigned Staff
              </p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                <UserRound size={16} className="text-slate-400" />
                {complaint.staff?.name || "Not assigned yet"}
              </p>
            </div>

            {complaint.staff?.contact && (
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Staff Contact
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {complaint.staff.contact}
                </p>
              </div>
            )}
          </div>

          <div className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-900">
              Complaint Description
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {complaint.description}
            </p>
          </div>
        </section>

        {/* Completion OTP */}
        {complaint.status === "IN_PROGRESS" && (
          <section className="rounded-xl border border-violet-200 bg-violet-50 p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-violet-100 p-3 text-violet-700">
                <CheckCircle2 size={24} />
              </div>

              <div className="flex-1">
                <h2 className="text-lg font-bold text-violet-900">
                  Complaint Completion OTP
                </h2>

                <p className="mt-1 text-sm leading-6 text-violet-800">
                  Share this OTP with the assigned staff only after the work
                  has been completed. This OTP is required to confirm
                  completion.
                </p>

                {complaint.completion_otp ? (
                  <div className="mt-5 inline-flex rounded-xl border border-violet-200 bg-white px-6 py-4">
                    <span className="text-3xl font-extrabold tracking-[0.35em] text-violet-800">
                      {complaint.completion_otp}
                    </span>
                  </div>
                ) : (
                  <p className="mt-4 text-sm font-medium text-violet-800">
                    OTP is not available right now. Please refresh the page.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Timeline */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-bold text-slate-900">
            Complaint Timeline
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Follow the progress of your complaint.
          </p>

          <div className="mt-7 space-y-6">
            {timeline.map((entry, index) => {
              const isCurrent = index === timeline.length - 1;

              return (
                <div
                  key={`${entry.status}-${entry.date}-${index}`}
                  className="flex gap-4"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isCurrent
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      <CheckCircle2 size={19} />
                    </div>

                    {index !== timeline.length - 1 && (
                      <div className="mt-2 min-h-10 w-0.5 flex-1 bg-slate-200" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {formatStatus(entry.status)}
                      </h3>

                      {isCurrent && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          Current Status
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {entry.note}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {formatDate(entry.date)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Completion Information */}
        {complaint.status === "COMPLETED" && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-5">
            <h2 className="font-bold text-green-800">
              Complaint Completed
            </h2>
            <p className="mt-1 text-sm text-green-700">
              This complaint was completed on{" "}
              {formatDate(complaint.completed_at)}.
            </p>
          </div>
        )}

        {/* Rate the Work */}
        {complaint.status === "COMPLETED" && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-bold text-slate-900">
              Rate the Work
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Share your experience with the completed work.
            </p>

            {complaint.rating !== null ? (
              <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-5">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 size={21} />
                  <h3 className="font-semibold">
                    Thank you for your feedback!
                  </h3>
                </div>

                <p className="mt-2 text-sm text-green-700">
                  You have already submitted your rating for this complaint.
                </p>

                <div className="mt-3 flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={22}
                      className={
                        index < complaint.rating!
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Your Rating
                  </label>

                  <div className="mt-3 flex items-center gap-2">
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;

                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRatingStars(value)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          aria-pressed={ratingStars === value}
                          className="transition hover:scale-110"
                        >
                          <Star
                            size={32}
                            className={
                              value <= ratingStars
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }
                          />
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {ratingStars === 0
                      ? "Select 1 to 5 stars"
                      : `You selected ${ratingStars} out of 5 stars`}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="ratingComment"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Your Comment (Optional)
                  </label>

                  <textarea
                    id="ratingComment"
                    rows={4}
                    value={ratingComment}
                    onChange={(event) => setRatingComment(event.target.value)}
                    placeholder="Share your experience..."
                    className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {ratingError && (
                  <p className="text-sm font-medium text-red-600">
                    {ratingError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleSubmitRating}
                  disabled={ratingSubmitting || ratingStars === 0}
                  className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {ratingSubmitting ? "Submitting..." : "Submit Rating"}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Cancelled Information */}
        {complaint.status === "CANCELLED" && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <h2 className="font-bold text-red-800">
              Complaint Cancelled
            </h2>
            <p className="mt-1 text-sm text-red-700">
              This complaint has been cancelled.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResidentComplaintDetail;
