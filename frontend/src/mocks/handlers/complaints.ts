
import { http, HttpResponse } from "msw";
import { getMockStaffById } from "./staff";

const BASE = `${import.meta.env.VITE_API_URL}/api/v1`;
const STORAGE_KEY = "mock_complaints";

type ComplaintStatus =
  | "PENDING"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

type ComplaintType = {
  id: number;
  name: string;
};

type Complaint = {
  id: number;
  number: string;
  name: string;
  contact: string;
  email?: string;
  block: string;
  type: ComplaintType;
  preferred_time?: string;
  description: string;
  status: ComplaintStatus;
  staff: { id: number; name: string; contact?: string } | null;
  started_at: string | null;
  completed_at: string | null;
  rating: { stars: number; comment?: string; created_at: string } | null;
  created_at: string;
  history: { status: string; created_at: string; note?: string }[];
};

const complaintTypes: ComplaintType[] = [
  { id: 4, name: "Plumbing" },
  { id: 5, name: "Electrical" },
];

const initialComplaints: Complaint[] = [
  {
    id: 42,
    number: "1001",
    name: "Anita Sharma",
    contact: "9812345678",
    email: "anita@example.com",
    block: "B-204",
    type: complaintTypes[0],
    preferred_time: "10:00-12:00",
    description: "Kitchen tap leaking",
    status: "ASSIGNED",
    staff: { id: 5, name: "Suresh Kumar", contact: "9876543210" },
    started_at: null,
    completed_at: null,
    rating: null,
    created_at: "2026-12-01T09:15:00Z",
    history: [],
  },
];

const complaints: Complaint[] = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        return parsed as Complaint[];
      }
    }
  } catch {
    console.warn("Unable to load saved mock complaints.");
  }

  return [...initialComplaints];
})();

// Refresh in-memory complaints from localStorage.
// This keeps different browser tabs in sync.
const syncComplaints = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        complaints.splice(0, complaints.length, ...parsed);
      }
    }
  } catch {
    console.warn("Unable to sync mock complaints.");
  }
};

// Save complaints for other tabs and future page loads.
const saveComplaints = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  } catch {
    console.warn("Unable to save mock complaints.");
  }
};

// Listen for changes made in another browser tab.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      syncComplaints();
    }
  });
}

const resident = {
  id: 7,
  mobile: "9812345678",
  name: "Anita Sharma",
  email: "anita@example.com",
  block: "B-204",
};

let nextComplaintId = 43;
let nextComplaintNumber = 1002;
let nextTypeId = 6;

const pageResponse = <T,>(items: T[], request: Request) => {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const pageSize = Math.min(
    100,
    Math.max(1, Number(url.searchParams.get("page_size") ?? 20)),
  );

  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    page_size: pageSize,
  };
};

const notFound = () =>
  HttpResponse.json({ detail: "Complaint not found" }, { status: 404 });

const addHistory = (complaint: Complaint, note?: string) => {
  complaint.history.push({
    status: complaint.status,
    created_at: new Date().toISOString(),
    ...(note ? { note } : {}),
  });
};

// Match complaint category with staff profession.
// Complaint type IDs and profession IDs are different.
const normalizeProfessionName = (name: string) => {
  const normalized = name.trim().toLowerCase();

  const aliases: Record<string, string> = {
    plumbing: "plumber",
    electrical: "electrician",
  };

  return aliases[normalized] ?? normalized;
};

const createComplaint = (body: Record<string, unknown>): Complaint => {
  syncComplaints();

  const type = complaintTypes.find(
    (item) => item.id === Number(body.type_id),
  );

  const complaint: Complaint = {
    id: nextComplaintId++,
    number: String(nextComplaintNumber++),
    name: String(body.name ?? resident.name),
    contact: String(body.contact ?? resident.mobile),
    email: String(body.email ?? resident.email),
    block: String(body.block ?? resident.block),
    type: type ?? complaintTypes[0],
    preferred_time: String(body.preferred_time ?? ""),
    description: String(body.description ?? ""),
    status: "PENDING",
    staff: null,
    started_at: null,
    completed_at: null,
    rating: null,
    created_at: new Date().toISOString(),
    history: [
      {
        status: "PENDING",
        created_at: new Date().toISOString(),
      },
    ],
  };

  complaints.push(complaint);
  saveComplaints();

  return complaint;
};

export const complaintsHandlers = [
  // Public complaint types
  http.get(`${BASE}/public/complaint-types`, () =>
    HttpResponse.json(complaintTypes),
  ),

  // Public complaint creation
  http.post(`${BASE}/public/complaints`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const complaint = createComplaint(body);

    return HttpResponse.json(
      { number: complaint.number },
      { status: 201 },
    );
  }),

  // Public complaint tracking
  http.get(`${BASE}/public/complaints/track`, ({ request }) => {
    syncComplaints();

    const url = new URL(request.url);
    const number = url.searchParams.get("number");
    const mobile = url.searchParams.get("mobile");

    const complaint = complaints.find(
      (item) => item.number === number && item.contact === mobile,
    );

    return complaint
      ? HttpResponse.json({
          number: complaint.number,
          status: complaint.status,
          history: complaint.history,
        })
      : notFound();
  }),

  // Admin complaint types
  http.get(`${BASE}/admin/complaint-types`, () =>
    HttpResponse.json(complaintTypes),
  ),

  http.post(`${BASE}/admin/complaint-types`, async ({ request }) => {
    const body = (await request.json()) as { name: string };
    const item = { id: nextTypeId++, name: body.name };

    complaintTypes.push(item);
    return HttpResponse.json(item, { status: 201 });
  }),

  http.patch(`${BASE}/admin/complaint-types/:id`, async ({ params, request }) => {
    const body = (await request.json()) as { name: string };
    const item = complaintTypes.find(
      (type) => type.id === Number(params.id),
    );

    if (!item) {
      return HttpResponse.json(
        { detail: "Complaint type not found" },
        { status: 404 },
      );
    }

    item.name = body.name;
    return HttpResponse.json(item);
  }),

  http.delete(`${BASE}/admin/complaint-types/:id`, ({ params }) => {
    syncComplaints();

    const id = Number(params.id);
    const inUse = complaints.some((item) => item.type.id === id);

    if (inUse) {
      return HttpResponse.json(
        { detail: "Complaint type is in use" },
        { status: 409 },
      );
    }

    const index = complaintTypes.findIndex((item) => item.id === id);

    if (index === -1) {
      return HttpResponse.json(
        { detail: "Complaint type not found" },
        { status: 404 },
      );
    }

    complaintTypes.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Admin complaint list
  http.get(`${BASE}/admin/complaints`, ({ request }) => {
    syncComplaints();

    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase() ?? "";
    const status = url.searchParams.get("status");
    const typeId = url.searchParams.get("type_id");
    const staffId = url.searchParams.get("staff_id");
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");

    const filtered = complaints.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search) ||
        item.number.includes(search) ||
        item.description.toLowerCase().includes(search);

      return (
        matchesSearch &&
        (!status || item.status === status) &&
        (!typeId || item.type.id === Number(typeId)) &&
        (!staffId || item.staff?.id === Number(staffId)) &&
        (!from || item.created_at >= from) &&
        (!to || item.created_at.slice(0, 10) <= to)
      );
    });

    return HttpResponse.json(pageResponse(filtered, request));
  }),

  // Admin complaint counts
  http.get(`${BASE}/admin/complaints/counts`, () => {
    syncComplaints();

    const counts = {
      PENDING: 0,
      ASSIGNED: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
      CANCELLED: 0,
      today: 0,
    };

    complaints.forEach((item) => {
      counts[item.status]++;

      if (
        item.created_at.slice(0, 10) ===
        new Date().toISOString().slice(0, 10)
      ) {
        counts.today++;
      }
    });

    return HttpResponse.json(counts);
  }),

  // Admin complaint details
  http.get(`${BASE}/admin/complaints/:id`, ({ params }) => {
    syncComplaints();

    const complaint = complaints.find(
      (item) => item.id === Number(params.id),
    );

    return complaint ? HttpResponse.json(complaint) : notFound();
  }),

  // Admin complaint update
  http.patch(`${BASE}/admin/complaints/:id`, async ({ params, request }) => {
    syncComplaints();

    const body = (await request.json()) as Record<string, unknown>;
    const complaint = complaints.find(
      (item) => item.id === Number(params.id),
    );

    if (!complaint) return notFound();

    if (body.type_id !== undefined) {
      const type = complaintTypes.find(
        (item) => item.id === Number(body.type_id),
      );

      if (!type) {
        return HttpResponse.json(
          { detail: "Complaint type not found" },
          { status: 404 },
        );
      }

      complaint.type = type;
    }

    if (body.block !== undefined) complaint.block = String(body.block);

    if (body.description !== undefined) {
      complaint.description = String(body.description);
    }

    if (body.preferred_time !== undefined) {
      complaint.preferred_time = String(body.preferred_time);
    }

    saveComplaints();

    return HttpResponse.json(complaint);
  }),

  // Admin assign / re-assign complaint
  http.post(
    `${BASE}/admin/complaints/:id/assign`,
    async ({ params, request }) => {
      syncComplaints();

      const body = (await request.json()) as { staff_id: number };

      const complaint = complaints.find(
        (item) => item.id === Number(params.id),
      );

      if (!complaint) return notFound();

      if (
        complaint.status === "IN_PROGRESS" ||
        complaint.status === "COMPLETED"
      ) {
        return HttpResponse.json(
          { detail: "Complaint cannot be assigned now" },
          { status: 409 },
        );
      }

      if (!Number.isInteger(body.staff_id)) {
        return HttpResponse.json(
          { detail: "Valid staff_id is required" },
          { status: 422 },
        );
      }

      const selectedStaff = getMockStaffById(body.staff_id);

      if (!selectedStaff) {
        return HttpResponse.json(
          { detail: "Staff not found" },
          { status: 404 },
        );
      }

      if (selectedStaff.status !== "ACTIVE") {
        return HttpResponse.json(
          { detail: "Only active staff can be assigned" },
          { status: 409 },
        );
      }

      const complaintProfession = normalizeProfessionName(
        complaint.type.name,
      );

      const staffProfession = normalizeProfessionName(
        selectedStaff.profession.name,
      );

      if (complaintProfession !== staffProfession) {
        return HttpResponse.json(
          {
            detail: "Selected staff profession does not match complaint type",
          },
          { status: 422 },
        );
      }

      const wasAssigned = complaint.staff !== null;

      complaint.staff = {
        id: selectedStaff.id,
        name: selectedStaff.name,
        contact: selectedStaff.contact,
      };

      complaint.status = "ASSIGNED";

      addHistory(
        complaint,
        wasAssigned
          ? `Complaint re-assigned to ${selectedStaff.name}`
          : `Complaint assigned to ${selectedStaff.name}`,
      );

      saveComplaints();

      return HttpResponse.json(complaint);
    },
  ),

  // Admin close / cancel complaint
  http.post(
    `${BASE}/admin/complaints/:id/close`,
    async ({ params, request }) => {
      syncComplaints();

      const body = (await request.json()) as {
        status?: unknown;
        reason?: unknown;
      };

      const complaint = complaints.find(
        (item) => item.id === Number(params.id),
      );

      if (!complaint) return notFound();

      // Validate status
      if (
        body.status !== "COMPLETED" &&
        body.status !== "CANCELLED"
      ) {
        return HttpResponse.json(
          { detail: "Invalid complaint status." },
          { status: 400 },
        );
      }

      // Validate reason
      if (
        typeof body.reason !== "string" ||
        !body.reason.trim()
      ) {
        return HttpResponse.json(
          { detail: "Reason is required." },
          { status: 400 },
        );
      }

      const reason = body.reason.trim();

      if (reason.length < 5) {
        return HttpResponse.json(
          { detail: "Reason must be at least 5 characters." },
          { status: 400 },
        );
      }

      if (reason.length > 500) {
        return HttpResponse.json(
          { detail: "Reason cannot exceed 500 characters." },
          { status: 400 },
        );
      }

      // Prevent closing an already closed complaint
      if (
        complaint.status === "COMPLETED" ||
        complaint.status === "CANCELLED"
      ) {
        return HttpResponse.json(
          { detail: "Complaint is already closed." },
          { status: 409 },
        );
      }

      complaint.status = body.status;

      if (body.status === "COMPLETED") {
        complaint.completed_at = new Date().toISOString();
      }

      addHistory(complaint, reason);
      saveComplaints();

      return HttpResponse.json(complaint);
    },
  ),

  // Staff complaint list
  http.get(`${BASE}/staff/complaints`, ({ request }) => {
    syncComplaints();

    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    const filtered = complaints.filter(
      (item) => !status || item.status === status,
    );

    return HttpResponse.json(pageResponse(filtered, request));
  }),

  // Staff complaint details
  http.get(`${BASE}/staff/complaints/:id`, ({ params }) => {
    syncComplaints();

    const complaint = complaints.find(
      (item) => item.id === Number(params.id),
    );

    return complaint ? HttpResponse.json(complaint) : notFound();
  }),

  // Staff start complaint
  http.post(`${BASE}/staff/complaints/:id/start`, ({ params }) => {
    syncComplaints();

    const complaint = complaints.find(
      (item) => item.id === Number(params.id),
    );

    if (!complaint) return notFound();

    complaint.status = "IN_PROGRESS";
    complaint.started_at = new Date().toISOString();
    addHistory(complaint, "Work started");

    saveComplaints();

    return HttpResponse.json(complaint);
  }),

  // Staff complete complaint
  http.post(
    `${BASE}/staff/complaints/:id/complete`,
    async ({ params, request }) => {
      syncComplaints();

      const body = (await request.json()) as { otp: string };

      const complaint = complaints.find(
        (item) => item.id === Number(params.id),
      );

      if (!complaint) return notFound();

      if (body.otp !== "482913") {
        return HttpResponse.json(
          { detail: "Invalid OTP" },
          { status: 422 },
        );
      }

      complaint.status = "COMPLETED";
      complaint.completed_at = new Date().toISOString();
      addHistory(complaint, "Work completed");

      saveComplaints();

      return HttpResponse.json(complaint);
    },
  ),

  // Resident profile
  http.get(`${BASE}/resident/me`, () =>
    HttpResponse.json(resident),
  ),

  http.patch(`${BASE}/resident/me`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;

    if (body.name !== undefined) resident.name = String(body.name);
    if (body.email !== undefined) resident.email = String(body.email);
    if (body.block !== undefined) resident.block = String(body.block);

    return HttpResponse.json(resident);
  }),

  // Resident create complaint
  http.post(`${BASE}/resident/complaints`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const complaint = createComplaint(body);

    return HttpResponse.json(
      { number: complaint.number },
      { status: 201 },
    );
  }),

  // Resident complaint list
  http.get(`${BASE}/resident/complaints`, ({ request }) => {
    syncComplaints();

    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    const filtered = complaints.filter(
      (item) =>
        item.contact === resident.mobile &&
        (!status || item.status === status),
    );

    return HttpResponse.json(pageResponse(filtered, request));
  }),

  // Resident complaint details
  http.get(`${BASE}/resident/complaints/:id`, ({ params }) => {
    syncComplaints();

    const complaint = complaints.find(
      (item) =>
        item.id === Number(params.id) &&
        item.contact === resident.mobile,
    );

    return complaint
      ? HttpResponse.json({
          ...complaint,
          completion_otp:
            complaint.status === "IN_PROGRESS" ? "482913" : null,
        })
      : notFound();
  }),

  // Resident complaint rating
  http.post(
    `${BASE}/resident/complaints/:id/rating`,
    async ({ params, request }) => {
      syncComplaints();

      const body = (await request.json()) as {
        stars: number;
        comment?: string;
      };

      const complaint = complaints.find(
        (item) =>
          item.id === Number(params.id) &&
          item.contact === resident.mobile,
      );

      if (!complaint) return notFound();

      if (complaint.status !== "COMPLETED" || complaint.rating) {
        return HttpResponse.json(
          { detail: "Complaint cannot be rated" },
          { status: 409 },
        );
      }

      complaint.rating = {
        stars: body.stars,
        comment: body.comment,
        created_at: new Date().toISOString(),
      };

      saveComplaints();

      return HttpResponse.json(complaint.rating, { status: 201 });
    },
  ),
];
