
import { http, HttpResponse } from "msw";

const BASE = `${import.meta.env.VITE_API_URL}/api/v1`;

type UserRole = "admin" | "super_admin" | "staff" | "resident";

const createTokenPair = (role: UserRole) => ({
  access_token: "mock-access-token",
  refresh_token: "mock-refresh-token",
  token_type: "bearer",
  expires_in: 1800,
  user: {
    id: role === "super_admin" ? 2 : 1,
    name:
      role === "super_admin"
        ? "Super Admin"
        : role === "admin"
          ? "Ravi Admin"
          : role === "staff"
            ? "Suresh Staff"
            : "Resident User",
    role,
  },
});

export const authHandlers = [
  // Admin Login
  http.post(`${BASE}/auth/admin/login`, async ({ request }) => {
    const body = (await request.json()) as {
      email: string;
      password: string;
    };

    const email = body.email.trim().toLowerCase();

    if (
      email === "admin@example.com" &&
      body.password === "Admin@123"
    ) {
      return HttpResponse.json(createTokenPair("admin"));
    }

    if (
      email === "superadmin@example.com" &&
      body.password === "Super@123"
    ) {
      return HttpResponse.json(createTokenPair("super_admin"));
    }

    return HttpResponse.json(
      { detail: "Invalid email or password." },
      { status: 401 },
    );
  }),

  // Admin Change Password
  http.post(`${BASE}/auth/admin/change-password`, async ({ request }) => {
    const body = (await request.json()) as {
      old_password: string;
      new_password: string;
    };

    return HttpResponse.json({ ok: Boolean(body.new_password) });
  }),

  // Staff Send OTP
  http.post(`${BASE}/auth/staff/send-otp`, async ({ request }) => {
    const body = (await request.json()) as { email: string };
    return HttpResponse.json({ sent: Boolean(body.email) });
  }),

  // Staff Verify OTP
  http.post(`${BASE}/auth/staff/verify-otp`, async ({ request }) => {
    await request.json();
    return HttpResponse.json(createTokenPair("staff"));
  }),

  // Resident Send OTP
  http.post(`${BASE}/auth/resident/send-otp`, async ({ request }) => {
    const body = (await request.json()) as { mobile: string };
    return HttpResponse.json({ sent: Boolean(body.mobile) });
  }),

  // Resident Verify OTP
  http.post(`${BASE}/auth/resident/verify-otp`, async ({ request }) => {
    await request.json();
    return HttpResponse.json(createTokenPair("resident"));
  }),

  
  // Refresh Token
  http.post(`${BASE}/auth/refresh`, async ({ request }) => {
    const body = (await request.json()) as {
      refresh_token?: string;
    };

    if (body.refresh_token !== "mock-refresh-token") {
      return HttpResponse.json(
        { detail: "Invalid refresh token" },
        { status: 401 },
      );
    }

    return HttpResponse.json(createTokenPair("admin"));
  }),


  // Logout
  http.post(`${BASE}/auth/logout`, async ({ request }) => {
    await request.json();
    return new HttpResponse(null, { status: 204 });
  }),
];
