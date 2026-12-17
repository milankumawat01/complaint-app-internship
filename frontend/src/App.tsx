
import { useState } from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import {
  ShieldCheck,
  ClipboardList,
  SearchCheck,
  CheckCircle2,
  Clock3,
  BellRing,
  Users,
  ArrowRight,
  FileText,
  MessageSquare,
  Headphones,
  LockKeyhole,
} from "lucide-react";

import Login from "@/pages/Login";
import ResidentLogin from "@/pages/ResidentLogin";
import StaffLogin from "@/pages/StaffLogin";
import StaffComplaints from "@/pages/StaffComplaints";
import ResidentProfile from "@/pages/ResidentProfile";
import MyComplaints from "@/pages/MyComplaints";
import ResidentComplaintDetail from "@/pages/ResidentComplaintDetail";
import ResidentNewComplaint from "@/pages/ResidentNewComplaint";
import TrackComplaint from "@/pages/TrackComplaint";
import PublicComplaintForm from "@/pages/PublicComplaintForm";
import PublicForm from "@/pages/PublicForm";
import Contact from "@/pages/Contact";

// F74 - Static Pages
import Terms from "@/pages/Terms";
import Privacy from "@/pages/Privacy";
import NotFound from "@/pages/NotFound";

import AdminIssuedHistory from "@/pages/AdminIssuedHistory";
import AdminRejectReasons from "@/pages/AdminRejectReasons";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminTaskDashboard from "@/pages/AdminTaskDashboard";
import AdminAdmins from "@/pages/AdminAdmins";
import FormTesting from "@/pages/FormTesting";
import AdminFormBuilder from "@/pages/AdminFormBuilder";
import AdminForms from "@/pages/AdminForms";
import AdminFormResponses from "@/pages/AdminFormResponses";
import AdminContactMessages from "@/pages/AdminContactMessages";
import ImageViewerTesting from "@/pages/ImageViewerTesting";
import ChangePassword from "@/pages/ChangePassword";
import MyProfile from "@/pages/MyProfile";
import UtilsTesting from "@/pages/UtilsTesting";
import AdminSettings from "@/pages/AdminSettings";
import AdminProfessions from "@/pages/AdminProfessions";
import AdminComplaintTypes from "@/pages/AdminComplaintTypes";
import AdminStaff from "@/pages/AdminStaff";
import AdminStaffForm from "@/pages/AdminStaffForm";
import AdminStaffDetail from "@/pages/AdminStaffDetail";
import AdminAuditLog from "@/pages/AdminAuditLog";
import AdminLocations from "@/pages/AdminLocations";
import AdminTimeSlots from "@/pages/AdminTimeSlots";
import AdminLocationDetail from "@/pages/AdminLocationDetail";
import AdminResetPassword from "@/pages/AdminResetPassword";
import AdminComplaints from "@/pages/AdminComplaints";
import AdminTaskTemplates from "@/pages/AdminTaskTemplates";
import AdminTaskAssignments from "@/pages/AdminTaskAssignments";
import AdminExecutions from "@/pages/AdminExecutions";
import AdminMaterialRequests from "@/pages/AdminMaterialRequests";

// Inventory
import InventoryDashboard from "@/pages/InventoryDashboard";
import AdminStockList from "@/pages/AdminStockList";
import AdminLowStock from "@/pages/AdminLowStock";
import AdminProducts from "@/pages/AdminProducts";
import AdminProductDetail from "@/pages/AdminProductDetail";
import AdminUnits from "@/pages/AdminUnits";

// Notifications and Banners
import AdminNotificationTemplates from "@/pages/AdminNotificationTemplates";
import AdminSendNotification from "@/pages/AdminSendNotification";
import AdminNotificationLogs from "@/pages/AdminNotificationLogs";
import AdminBanners from "@/pages/AdminBanners";

import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/layouts/AdminLayout";
import PublicLayout from "@/components/layouts/PublicLayout";

import Modal from "@/components/ui/modal";
import Drawer from "@/components/ui/drawer";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

// Landing Page - F63
function Home() {
  const steps = [
    {
      number: "01",
      icon: ClipboardList,
      title: "Submit Your Complaint",
      description:
        "Fill out a simple complaint form with the details of your issue. Add the relevant information so the team can understand your concern.",
    },
    {
      number: "02",
      icon: SearchCheck,
      title: "Track Your Complaint",
      description:
        "Use your complaint number to check the latest status and follow the progress of your submitted complaint.",
    },
    {
      number: "03",
      icon: CheckCircle2,
      title: "Get Your Resolution",
      description:
        "The concerned team reviews your complaint, takes action, and updates you when the issue is resolved.",
    },
  ];

  const features = [
    {
      icon: Clock3,
      title: "Easy Complaint Submission",
      description:
        "Submit your complaints through a simple and user-friendly online form.",
    },
    {
      icon: SearchCheck,
      title: "Real-Time Status Tracking",
      description:
        "Check complaint progress and stay informed about its current status.",
    },
    {
      icon: BellRing,
      title: "Status Updates",
      description:
        "Stay updated as your complaint moves through the resolution process.",
    },
    {
      icon: Users,
      title: "Centralized Management",
      description:
        "Complaints are organized so the concerned team can review and manage them.",
    },
    {
      icon: LockKeyhole,
      title: "Secure Access",
      description:
        "Dedicated access for residents, staff, and administrators.",
    },
    {
      icon: Headphones,
      title: "Transparent Process",
      description:
        "Follow a clear process from complaint submission to final resolution.",
    },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl" />

        <div className="relative mx-auto grid min-h-[600px] w-full max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
              <ShieldCheck size={17} />
              Complaint Management System
            </div>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your Voice Matters.
              <span className="mt-2 block text-blue-600">
                We Are Here to Help.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Raise your concerns, track complaints, and get updates in one
              place. We make complaint management simple, transparent, and
              accessible for everyone.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/submit-complaint"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Submit a Complaint
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/track-complaint"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600"
              >
                <SearchCheck size={19} />
                Track Complaint
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Simple process
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Transparent tracking
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Easy access
              </span>
            </div>
          </div>

          {/* Hero Illustration Card */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2rem] bg-blue-200/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-5 shadow-2xl shadow-blue-100/70 sm:p-8">
              <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-7 text-white sm:p-9">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                  <ShieldCheck size={38} />
                </div>

                <h2 className="mt-7 text-2xl font-bold sm:text-3xl">
                  Transparent Complaint Handling
                </h2>

                <p className="mt-3 leading-7 text-blue-100">
                  A centralized platform designed to make complaint submission
                  and management easier for everyone.
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <FileText size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      Submit Complaints
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Share your concern easily
                    </p>
                  </div>
                  <CheckCircle2 className="text-green-600" size={21} />
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <SearchCheck size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      Track Progress
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Follow your complaint status
                    </p>
                  </div>
                  <CheckCircle2 className="text-green-600" size={21} />
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                    <MessageSquare size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      Get Updates
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Stay informed throughout
                    </p>
                  </div>
                  <CheckCircle2 className="text-green-600" size={21} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Simple Process
            </span>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              How It Works
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Getting your issue addressed is simple. Follow these three easy
              steps.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="group relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon size={28} />
                    </div>
                    <span className="text-4xl font-extrabold text-slate-100">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Platform Features
            </span>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Everything You Need in One Place
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Our platform provides the tools needed to make complaint
              management more organized and transparent.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={25} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-14 text-center shadow-xl shadow-blue-200/50 sm:px-12 sm:py-16">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white">
            <MessageSquare size={34} />
          </div>

          <h2 className="mt-6 text-3xl font-extrabold text-white sm:text-4xl">
            Have a Concern? We Are Listening.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-blue-100">
            Do not let your concerns go unheard. Submit your complaint today
            and take the first step towards getting it resolved.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/submit-complaint"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Submit a Complaint
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/track-complaint"
              className="inline-flex items-center justify-center rounded-xl border border-white/40 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Track Existing Complaint
            </Link>
          </div>
        </div>
      </section>

      {/* Admin Access */}
      <section className="border-t border-slate-100 bg-slate-50 px-4 py-8 text-center">
        <p className="text-sm text-slate-500">
          Are you an administrator?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            Admin Login
          </Link>
        </p>
      </section>
    </PublicLayout>
  );
}

// Component Testing Page
function ComponentTesting() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { showToast } = useToast();

  const handleConfirm = () => {
    setConfirmOpen(false);
    showToast("Action confirmed successfully!", "success");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Component Testing
        </h1>

        <p className="text-gray-600">
          Test Modal, Drawer, Confirm and Toast components.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setModalOpen(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Open Modal
          </button>

          <button
            onClick={() => setDrawerOpen(true)}
            className="rounded-md bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
          >
            Open Drawer
          </button>

          <button
            onClick={() => setConfirmOpen(true)}
            className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Open Confirm
          </button>
        </div>

        <div className="space-y-3 rounded-lg border bg-white p-5">
          <h2 className="font-semibold text-gray-800">Toast Testing</h2>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => showToast("Success message!", "success")}
              className="rounded-md bg-green-600 px-4 py-2 text-white"
            >
              Success Toast
            </button>

            <button
              onClick={() => showToast("Something went wrong!", "error")}
              className="rounded-md bg-red-600 px-4 py-2 text-white"
            >
              Error Toast
            </button>

            <button
              onClick={() => showToast("Here is some information.", "info")}
              className="rounded-md bg-blue-600 px-4 py-2 text-white"
            >
              Info Toast
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Test Modal"
      >
        <p className="text-gray-600">Modal is working successfully!</p>

        <button
          onClick={() => setModalOpen(false)}
          className="mt-5 rounded-md bg-blue-600 px-4 py-2 text-white"
        >
          Close Modal
        </button>
      </Modal>

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Test Drawer"
      >
        <p className="text-gray-600">Drawer is working successfully!</p>

        <button
          onClick={() => setDrawerOpen(false)}
          className="mt-5 rounded-md bg-purple-600 px-4 py-2 text-white"
        >
          Close Drawer
        </button>
      </Drawer>

      <Confirm
        isOpen={confirmOpen}
        title="Confirm Action"
        message="Are you sure you want to continue?"
        confirmText="Yes, Confirm"
        cancelText="Cancel"
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

// Admin Dashboard
function Admin() {
  return <AdminDashboard />;
}

function SuperAdmin() {
  return <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>;
}

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/resident-login" element={<ResidentLogin />} />
      <Route path="/staff-login" element={<StaffLogin />} />

      {/* Staff Dashboard */}
      <Route
        path="/staff/complaints"
        element={
          <ProtectedRoute allowedRoles={["staff"]}>
            <StaffComplaints />
          </ProtectedRoute>
        }
      />

      {/* Track Complaint */}
      <Route
        path="/track-complaint"
        element={
          <PublicLayout>
            <TrackComplaint />
          </PublicLayout>
        }
      />

      {/* Contact Page - F73 */}
      <Route
        path="/contact"
        element={
          <PublicLayout>
            <Contact />
          </PublicLayout>
        }
      />

      {/* Terms and Conditions - F74 */}
      <Route
        path="/terms"
        element={
          <PublicLayout>
            <Terms />
          </PublicLayout>
        }
      />

      {/* Privacy Policy - F74 */}
      <Route
        path="/privacy"
        element={
          <PublicLayout>
            <Privacy />
          </PublicLayout>
        }
      />

      {/* Public Complaint Form */}
      <Route
        path="/submit-complaint"
        element={
          <PublicLayout>
            <PublicComplaintForm />
          </PublicLayout>
        }
      />

      {/* Public Dynamic Form */}
      <Route path="/form/:id" element={<PublicForm />} />

      {/* Testing Routes */}
      <Route path="/components-test" element={<ComponentTesting />} />
      <Route path="/forms-test" element={<FormTesting />} />
      <Route path="/image-viewer-test" element={<ImageViewerTesting />} />
      <Route path="/utils-test" element={<UtilsTesting />} />

      {/* Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <Admin />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Task Dashboard */}
      <Route
        path="/admin/task-dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminTaskDashboard />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Profile */}
      <Route
        path="/admin/profile"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <MyProfile />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Management */}
      <Route
        path="/admin/admins"
        element={
          <ProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAdmins />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Reset Admin Password */}
      <Route
        path="/admin/reset-password"
        element={
          <ProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminResetPassword />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Settings */}
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminSettings />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Professions */}
      <Route
        path="/admin/professions"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminProfessions />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Complaint Types */}
      <Route
        path="/admin/complaint-types"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminComplaintTypes />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Task Templates */}
      <Route
        path="/admin/task-templates"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminTaskTemplates />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Task Assignments */}
      <Route
        path="/admin/task-assignments"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminTaskAssignments />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Forms List */}
      <Route
        path="/admin/forms"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminForms />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Form Builder */}
      <Route
        path="/admin/forms/builder"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminFormBuilder />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Form Responses */}
      <Route
        path="/admin/forms/:id/responses"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminFormResponses />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Contact Messages */}
      <Route
        path="/admin/contact-messages"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminContactMessages />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Notification Templates */}
      <Route
        path="/admin/notification-templates"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminNotificationTemplates />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Send Notification */}
      <Route
        path="/admin/send-notification"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminSendNotification />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Notification Logs */}
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminNotificationLogs />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Banners */}
      <Route
        path="/admin/banners"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminBanners />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Inventory Dashboard */}
      <Route
        path="/admin/inventory/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <InventoryDashboard />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Stock List */}
      <Route
        path="/admin/inventory"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminStockList />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Low Stock */}
      <Route
        path="/admin/inventory/low-stock"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminLowStock />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Issued History */}
      <Route
        path="/admin/inventory/issued-history"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminIssuedHistory />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Products */}
      <Route
        path="/admin/products"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminProducts />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Product Detail */}
      <Route
        path="/admin/products/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminProductDetail />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Units */}
      <Route
        path="/admin/units"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminUnits />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Material Requests */}
      <Route
        path="/admin/material-requests"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminMaterialRequests />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Reject Reasons */}
      <Route
        path="/admin/reject-reasons"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminRejectReasons />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Executions Review */}
      <Route
        path="/admin/executions"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminExecutions />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Staff List */}
      <Route
        path="/admin/staff"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminStaff />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Staff Create */}
      <Route
        path="/admin/staff/create"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminStaffForm />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Staff Edit */}
      <Route
        path="/admin/staff/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminStaffForm />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Staff Detail */}
      <Route
        path="/admin/staff/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminStaffDetail />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Audit Log */}
      <Route
        path="/admin/audit-log"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminAuditLog />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Locations */}
      <Route
        path="/admin/locations"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminLocations />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Time Slots */}
      <Route
        path="/admin/time-slots"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminTimeSlots />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Location Detail */}
      <Route
        path="/admin/locations/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminLocationDetail />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Change Password */}
      <Route
        path="/admin/change-password"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <ChangePassword />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Complaints */}
      <Route
        path="/admin/complaints"
        element={
          <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
            <AdminLayout>
              <AdminComplaints />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Super Admin */}
      <Route
        path="/super-admin"
        element={
          <ProtectedRoute allowedRoles={["super_admin"]}>
            <SuperAdmin />
          </ProtectedRoute>
        }
      />

      {/* Resident Dashboard */}
      <Route
        path="/resident"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <Navigate to="/resident/profile" replace />
          </ProtectedRoute>
        }
      />

      {/* Resident New Complaint */}
      <Route
        path="/resident/new-complaint"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <ResidentNewComplaint />
          </ProtectedRoute>
        }
      />

      {/* Resident Profile */}
      <Route
        path="/resident/profile"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <ResidentProfile />
          </ProtectedRoute>
        }
      />

      {/* My Complaints */}
      <Route
        path="/resident/complaints"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <MyComplaints />
          </ProtectedRoute>
        }
      />

      {/* Resident Complaint Details */}
      <Route
        path="/resident/complaints/:id"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <ResidentComplaintDetail />
          </ProtectedRoute>
        }
      />

      {/* 404 Not Found - F74 (keep this last) */}
      <Route
        path="*"
        element={
          <PublicLayout>
            <NotFound />
          </PublicLayout>
        }
      />
    </Routes>
  );
}

export default App;
