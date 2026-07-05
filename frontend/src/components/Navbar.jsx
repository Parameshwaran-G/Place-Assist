import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Bot, Layout, Menu, X, ChevronRight } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Upload Resume', path: '/upload-resume' },
  { name: 'Resume Evaluation', path: '/resume-evaluation' },
  { name: 'Skill Gap Analysis', path: '/skill-gap' },
  { name: 'Weekly Roadmap', path: '/roadmap' },
  { name: 'Course Recommendations', path: '/courses' },
  { name: 'Tech Stack Guide', path: '/tech-stack' },
  { name: 'Company Prep', path: '/company-prep' },
  { name: 'Mock Interviews', path: '/mock-interviews' },
  { name: 'Coding Stats', path: '/coding-stats' },
  { name: 'Progress Analytics', path: '/analytics' },
  { name: 'My Profile', path: '/profile' },
];

const Navbar = ({ onMobileMenuToggle }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile nav is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const toggleMobile = () => {
    setMobileOpen(prev => !prev);
    if (onMobileMenuToggle) onMobileMenuToggle(!mobileOpen);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-darkBorder bg-darkBg/90 backdrop-blur-md px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div className="bg-primary/20 p-1.5 sm:p-2 rounded-lg border border-primary/40 shadow-neonPrimary">
            <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-primary-light" />
          </div>
          <span className="text-lg sm:text-xl font-extrabold tracking-wider bg-gradient-to-r from-primary-light via-slate-100 to-accent bg-clip-text text-transparent">
            PLACEASSIST
          </span>
        </Link>

        {/* Desktop Right Side */}
        <div className="flex items-center gap-2 sm:gap-4">
          {isAuthenticated ? (
            <>
              {/* Desktop dashboard link */}
              <Link
                to="/dashboard"
                className="hidden md:flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors mr-2"
              >
                <Layout className="w-4 h-4" />
                Dashboard
              </Link>

              {/* Desktop user info */}
              <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-darkBorder">
                <Link to="/profile" className="flex flex-col text-right hover:opacity-80 transition-opacity">
                  <span className="text-sm font-semibold text-slate-100 leading-tight">{user?.name}</span>
                  <span className="text-xs text-slate-400 leading-tight">{user?.email}</span>
                </Link>
                <button
                  onClick={logout}
                  className="bg-slate-800/80 hover:bg-red-500/10 hover:text-red-400 text-slate-300 border border-darkBorder hover:border-red-500/20 p-2 sm:p-2.5 rounded-lg transition-all duration-300"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={toggleMobile}
                className="md:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </>
          ) : (
            <div className="flex gap-2 sm:gap-3">
              <Link
                to="/login"
                className="px-3 sm:px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3 sm:px-4 py-2 text-sm font-semibold text-darkBg bg-accent hover:bg-accent-light rounded-lg transition-all duration-300 shadow-neonAccent"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile slide-in drawer */}
      {isAuthenticated && mobileOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer */}
          <div className="fixed top-0 left-0 h-full w-72 bg-darkCard border-r border-darkBorder z-50 md:hidden flex flex-col overflow-y-auto">
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-darkBorder">
              <div className="flex items-center gap-2">
                <div className="bg-primary/20 p-1.5 rounded-lg border border-primary/40">
                  <Bot className="w-5 h-5 text-primary-light" />
                </div>
                <span className="font-extrabold text-white">PLACEASSIST</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition-all"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User info */}
            <div className="px-5 py-4 border-b border-darkBorder">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary-light font-bold text-sm">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-white truncate">{user?.name}</span>
                  <span className="text-xs text-slate-400 truncate">{user?.email}</span>
                </div>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 py-3 px-3 space-y-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary/20 text-primary-light border-l-4 border-primary'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border-l-4 border-transparent'
                    }`
                  }
                >
                  <span>{item.name}</span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </NavLink>
              ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-darkBorder">
              <button
                onClick={() => { setMobileOpen(false); logout(); }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold rounded-xl border border-red-500/20 transition-all"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Navbar;
