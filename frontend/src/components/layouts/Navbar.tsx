
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ShieldCheck } from "lucide-react";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">
      <nav className="flex w-full items-center justify-between px-6 py-4 sm:px-8 lg:px-10">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <ShieldCheck size={27} />
          </div>

          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-900 sm:text-xl">
              Complaint Portal
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Management System
            </p>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-8 md:flex">
          <Link to="/" className="font-medium text-slate-700 transition hover:text-blue-600">
            Home
          </Link>

          <Link to="/track-complaint" className="font-medium text-slate-700 transition hover:text-blue-600">
            Track Complaint
          </Link>

          {/* Contact Link */}
          <Link to="/contact" className="font-medium text-slate-700 transition hover:text-blue-600">
            Contact
          </Link>

          <Link to="/login" className="font-medium text-slate-700 transition hover:text-blue-600">
            Admin Login
          </Link>

          <Link
            to="/resident-login"
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Resident Login
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 shadow-md md:hidden">
          <div className="flex flex-col gap-4">
            <Link to="/" onClick={closeMenu} className="font-medium text-slate-700 transition hover:text-blue-600">
              Home
            </Link>

            <Link to="/track-complaint" onClick={closeMenu} className="font-medium text-slate-700 transition hover:text-blue-600">
              Track Complaint
            </Link>

            {/* Contact Link */}
            <Link to="/contact" onClick={closeMenu} className="font-medium text-slate-700 transition hover:text-blue-600">
              Contact
            </Link>

            <Link to="/login" onClick={closeMenu} className="font-medium text-slate-700 transition hover:text-blue-600">
              Admin Login
            </Link>

            <Link
              to="/resident-login"
              onClick={closeMenu}
              className="rounded-xl bg-blue-600 px-5 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
            >
              Resident Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
