
import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

import Login from "@/pages/Login";
import ResidentLogin from "@/pages/ResidentLogin";
import AdminAdmins from "@/pages/AdminAdmins";
import FormTesting from "@/pages/FormTesting";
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

import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/layouts/AdminLayout";

import Modal from "@/components/ui/modal";
import Drawer from "@/components/ui/drawer";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">
        Complaint Management System
      </h1>

      <p className="text-gray-500">
        Frontend setup completed successfully!
      </p>

      <div className="flex gap-3">
        <Button onClick={() => (window.location.href = "/login")}>
          Admin Login
          <ArrowRight />
        </Button>

        <Button
          onClick={() => (window.location.href = "/resident-login")}
          variant="outline"
        >
          Resident Login
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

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
          <h2 className="font-semibold text-gray-800">
            Toast Testing
          </h2>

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
        <p className="text-gray-600">
          Modal is working successfully!
        </p>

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
        <p className="text-gray-600">
          Drawer is working successfully!
        </p>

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

function Admin() {
  return <h1 className="text-3xl font-bold">Admin Dashboard</h1>;
}

function SuperAdmin() {
  return <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>;
}

function Resident() {
  return <h1 className="text-3xl font-bold">Resident Dashboard</h1>;
}

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/resident-login" element={<ResidentLogin />} />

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

      {/* Resident */}
      <Route
        path="/resident"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <Resident />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
