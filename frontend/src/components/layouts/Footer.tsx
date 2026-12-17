
import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Phone } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Brand */}
        <div>
          <Link to="/" className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="font-bold text-white">Complaint Portal</h2>
              <p className="text-xs text-slate-400">Management System</p>
            </div>
          </Link>

          <p className="max-w-sm text-sm leading-6 text-slate-400">
            A simple and transparent platform to submit and manage complaints.
            We are committed to making complaint management easier and more
            accessible.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-4 font-semibold text-white">Quick Links</h3>
          <div className="flex flex-col items-start gap-3 text-sm">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>
            <Link to="/login" className="transition hover:text-white">
              Admin Login
            </Link>
            <Link to="/resident-login" className="transition hover:text-white">
              Resident Login
            </Link>
            <Link to="/contact" className="transition hover:text-white">
              Contact Us
            </Link>
            <Link to="/terms" className="transition hover:text-white">
              Terms & Conditions
            </Link>
            <Link to="/privacy" className="transition hover:text-white">
              Privacy Policy
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-4 font-semibold text-white">Contact</h3>
          <div className="space-y-4 text-sm">
            <p className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-blue-400" />
              <span>Contact your system administrator</span>
            </p>
            <p className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-blue-400" />
              <span>For support and assistance</span>
            </p>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center text-xs text-slate-500 sm:px-6 md:flex-row lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} Complaint Portal. All rights
            reserved.
          </p>
          <p>Designed for better complaint management.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
