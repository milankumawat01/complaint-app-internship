
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Settings,
  LayoutDashboard,
  ClipboardList,
  Users,
  Menu,
  X,
  UserCircle,
  LogOut,
  ShieldCheck,
  UserRound,
  BriefcaseBusiness,
  Activity,
  KeyRound,
  Clock,
  MapPin,
  Tags,
  ClipboardCheck,
  BookOpen,
  Package,
  Warehouse,
  FileText,
  BellRing,
  Send,
  History,
  Image,
  PackageSearch,
  AlertTriangle,
} from "lucide-react";

type AdminLayoutProps = {
  children: React.ReactNode;
};

function AdminLayout({ children }: AdminLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const userData = localStorage.getItem("user");

  const userRole = (() => {
    try {
      return userData ? JSON.parse(userData).role : "";
    } catch {
      return "";
    }
  })();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Inventory Dashboard",
      path: "/admin/inventory/dashboard",
      icon: Warehouse,
    },
    {
      name: "Material Requests",
      path: "/admin/material-requests",
      icon: ClipboardList,
    },
    {
      name: "Issued History",
      path: "/admin/inventory/issued-history",
      icon: History,
    },
    {
      name: "Stock List",
      path: "/admin/inventory",
      icon: PackageSearch,
    },
    {
      name: "Low Stock",
      path: "/admin/inventory/low-stock",
      icon: AlertTriangle,
    },
    {
      name: "Reject Reasons",
      path: "/admin/reject-reasons",
      icon: Tags,
    },
    {
      name: "Complaints",
      path: "/admin/complaints",
      icon: ClipboardList,
    },
    {
      name: "Staff",
      path: "/admin/staff",
      icon: Users,
    },

    ...(userRole === "super_admin"
      ? [
          {
            name: "Admins",
            path: "/admin/admins",
            icon: ShieldCheck,
          },
          {
            name: "Reset Password",
            path: "/admin/reset-password",
            icon: KeyRound,
          },
        ]
      : []),

    {
      name: "Professions",
      path: "/admin/professions",
      icon: BriefcaseBusiness,
    },
    {
      name: "Complaint Types",
      path: "/admin/complaint-types",
      icon: Tags,
    },
    {
      name: "Task Templates",
      path: "/admin/task-templates",
      icon: ClipboardList,
    },
    {
      name: "Task Assignments",
      path: "/admin/task-assignments",
      icon: ClipboardList,
    },
    {
      name: "Task Dashboard",
      path: "/admin/task-dashboard",
      icon: Activity,
    },
    {
      name: "Form Builder",
      path: "/admin/forms",
      icon: FileText,
    },
    {
      name: "Notification Templates",
      path: "/admin/notification-templates",
      icon: BellRing,
    },
    {
      name: "Send Notification",
      path: "/admin/send-notification",
      icon: Send,
    },
    {
      name: "Notification Logs",
      path: "/admin/notifications",
      icon: History,
    },
    {
      name: "Banners",
      path: "/admin/banners",
      icon: Image,
    },
    {
      name: "Executions Review",
      path: "/admin/executions",
      icon: ClipboardCheck,
    },
    {
      name: "AI Rule Book",
      path: "/admin/ai-rule-book",
      icon: BookOpen,
    },
    {
      name: "Locations",
      path: "/admin/locations",
      icon: MapPin,
    },
    {
      name: "Time Slots",
      path: "/admin/time-slots",
      icon: Clock,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Units",
      path: "/admin/units",
      icon: Package,
    },
    {
      name: "Audit Log",
      path: "/admin/audit-log",
      icon: Activity,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 flex-col overflow-hidden bg-slate-900 text-white transition-transform duration-300 md:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-700 px-6">
          <h2 className="text-xl font-bold">Complaint System</h2>

          <button
            className="md:hidden"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/admin"}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={20} className="shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Area */}
      <div className="min-h-screen md:ml-64">
        {/* Top Bar */}
        <header className="flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm md:px-6">
          <div className="flex items-center gap-3">
            <button
              className="text-gray-700 md:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>

            <h1 className="text-lg font-semibold text-gray-800">
              Admin Panel
            </h1>
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-gray-100"
            >
              <UserCircle size={24} />

              <span className="hidden text-sm font-medium sm:block">
                Admin
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 z-50 w-48 rounded-lg border bg-white py-2 shadow-lg">
                <div className="border-b px-4 py-2 text-sm font-medium text-gray-700">
                  Admin Account
                </div>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/admin/profile");
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  <UserRound size={16} />
                  My Profile
                </button>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/admin/change-password");
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  <ShieldCheck size={16} />
                  Change Password
                </button>

                <div className="border-t">
                  <button
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-red-600 hover:bg-gray-100"
                  >
                    <LogOut size={16} />
                    Close Menu
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
