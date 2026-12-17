
import { useState } from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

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

// Home Page
function Home() {
  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="mx-auto grid min-h-[560px] max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              Complaint Management System
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Your Voice Matters.
              <span className="text-blue-600">
                {" "}
                We Are Here to Help.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Submit complaints, track their progress, and stay informed.
              Our platform makes complaint management simple, transparent,
              and accessible.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/submit-complaint"
                className="rounded-lg bg-blue-600 px-7 py-3 text-center font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                Submit a Complaint
              </Link>

              <Link
                to="/login"
                className="rounded-lg border border-slate-300 bg-white px-7 py-3 text-center font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600"
              >
                Admin Login
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-blue-100 bg-white p-8 shadow-xl shadow-blue-100/50">
            <div className="rounded-2xl bg-blue-600 p-8 text-white">
              <ShieldCheck size={48} />

              <h2 className="mt-6 text-2xl font-bold">
                Transparent Complaint Handling
              </h2>

              <p className="mt-3 leading-7 text-blue-100">
                A centralized platform designed to make complaint submission
                and management easier for everyone.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">Easy Access</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Simple complaint submission
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">Stay Updated</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Follow complaint progress
                </p>
              </div>
            </div>
          </div>
        </div>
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

      {/* Contact Messages - F61 */}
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
    </Routes>
  );
}

export default App;
