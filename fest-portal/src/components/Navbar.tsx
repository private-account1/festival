import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, LogIn, LogOut, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import clsx from 'clsx';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/schedules', label: 'Schedules' },
  { to: '/results', label: 'Results' },
  { to: '/gallery', label: 'Gallery' },
];

export default function Navbar({ festName = 'Festival Portal', logoUrl }: { festName?: string; logoUrl?: string }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signInWithGoogle, signOut, isAdmin, isTeamLeader } = useAuth();

  const dashboardPath = isAdmin ? '/admin' : isTeamLeader ? '/team' : null;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 no-print"
    >
      <nav className="flex items-center gap-1 sm:gap-2 bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-lg shadow-slate-200/50 rounded-full px-3 py-2 max-w-4xl w-full">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 pl-1">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-crimson to-crimson-dark flex items-center justify-center text-white font-bold text-sm">
              F
            </div>
          )}
          <span className="font-semibold text-slate-800 hidden sm:inline text-sm truncate max-w-[120px]">
            {festName}
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1 ml-2 flex-1 justify-center">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={clsx(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                location.pathname === link.to || (link.to !== '/' && location.pathname.startsWith(link.to))
                  ? 'bg-crimson/10 text-crimson'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth */}
        <div className="ml-auto flex items-center gap-1">
          {user ? (
            <>
              {dashboardPath && (
                <button
                  onClick={() => navigate(dashboardPath)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>
              )}
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => signInWithGoogle()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-crimson text-white hover:bg-crimson-dark transition shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              Login
            </button>
          )}

          {/* Mobile menu */}
          <button
            className="md:hidden p-2 rounded-full hover:bg-slate-100"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full mt-2 left-4 right-4 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 flex flex-col gap-1 md:hidden"
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={clsx(
                'px-4 py-2.5 rounded-xl text-sm font-medium',
                location.pathname === link.to ? 'bg-crimson/10 text-crimson' : 'text-slate-700 hover:bg-slate-50'
              )}
            >
              {link.label}
            </Link>
          ))}
          {dashboardPath && (
            <button
              onClick={() => { navigate(dashboardPath); setOpen(false); }}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-left text-slate-700 hover:bg-slate-50"
            >
              Dashboard
            </button>
          )}
        </motion.div>
      )}
    </motion.header>
  );
}
