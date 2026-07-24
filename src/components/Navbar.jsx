/**
 * PolyLib - Navigation Bar Component
 * Displays branding, navigation links, role switcher badges, theme toggle, and user profile with auth controls.
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, UserCheck, Shield, GraduationCap, Palette, LayoutDashboard, LogOut, LogIn, UserPlus, Mail, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, logout, switchRole, isFirebaseConfigured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const roleIcons = {
    student: <GraduationCap className="w-3.5 h-3.5" />,
    librarian: <UserCheck className="w-3.5 h-3.5" />,
    admin: <Shield className="w-3.5 h-3.5" />
  };

  const roleBadges = {
    student: 'badge-info',
    librarian: 'badge-secondary',
    admin: 'badge-primary'
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="navbar bg-base-100 border-b border-base-200 sticky top-0 z-50 px-4 lg:px-8">
      {/* Brand & Main Nav Links */}
      <div className="navbar-start gap-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-primary">
          <div className="w-9 h-9 rounded-xl bg-primary text-primary-content flex items-center justify-center shadow-md">
            <BookOpen className="w-5 h-5" />
          </div>
          <span>Poly<span className="text-secondary">Lib</span></span>
        </Link>

        {/* Primary Page Links */}
        <div className="hidden lg:flex items-center gap-1 pl-4 border-l border-base-200 text-xs font-semibold">
          <Link
            to="/"
            className={`btn btn-sm btn-ghost gap-1.5 ${location.pathname === '/' ? 'bg-base-200 text-primary font-bold' : 'text-base-content/70'}`}
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
          <Link
            to="/design-system"
            className={`btn btn-sm btn-ghost gap-1.5 ${location.pathname === '/design-system' ? 'bg-accent/10 text-accent font-bold' : 'text-base-content/70'}`}
          >
            <Palette className="w-4 h-4 text-accent" /> UI Design System
          </Link>
        </div>
      </div>

      {/* Role Selector & Demo Testing Bar */}
      <div className="navbar-center hidden md:flex">
        <div className="join border border-base-300 rounded-lg p-0.5 bg-base-200/50">
          <button
            onClick={() => switchRole('student')}
            className={`btn btn-xs join-item ${user?.role === 'student' ? 'btn-primary' : 'btn-ghost'}`}
          >
            Student
          </button>
          <button
            onClick={() => switchRole('librarian')}
            className={`btn btn-xs join-item ${user?.role === 'librarian' ? 'btn-secondary' : 'btn-ghost'}`}
          >
            Librarian
          </button>
          <button
            onClick={() => switchRole('admin')}
            className={`btn btn-xs join-item ${user?.role === 'admin' ? 'btn-accent' : 'btn-ghost'}`}
          >
            Admin
          </button>
        </div>
      </div>

      {/* User & Controls */}
      <div className="navbar-end gap-2">
        <ThemeToggle />

        {/* Direct Link to Design System for smaller screens */}
        <Link to="/design-system" className="btn btn-square btn-ghost btn-sm lg:hidden" title="UI Design System">
          <Palette className="w-4 h-4 text-accent" />
        </Link>

        {user ? (
          <div className="dropdown dropdown-end pl-2 border-l border-base-200">
            <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
              <div className="w-9 h-9 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-base-100">
                <img src={user.avatar || user.photoURL} alt={user.name || user.displayName} />
              </div>
            </label>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-3 shadow-xl bg-base-100 rounded-2xl w-64 border border-base-200 space-y-2">
              <li className="px-2 py-1 border-b border-base-200 pb-3">
                <div className="flex flex-col items-start gap-1 p-0 hover:bg-transparent">
                  <span className="font-bold text-sm text-base-content">{user.name || user.displayName}</span>
                  <span className="text-xs text-base-content/60 truncate w-full">{user.email}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`badge ${roleBadges[user.role || 'student']} badge-xs gap-1 py-1 px-2 uppercase font-mono font-bold tracking-wider`}>
                      {roleIcons[user.role || 'student']} {user.role || 'student'}
                    </div>
                    {isFirebaseConfigured && (
                      <span className={`badge badge-xs text-[10px] font-bold ${user.emailVerified ? 'badge-success' : 'badge-warning'}`}>
                        {user.emailVerified ? 'Verified' : 'Unverified'}
                      </span>
                    )}
                  </div>
                </div>
              </li>
              <li>
                <Link to="/" className="flex items-center gap-2 py-2">
                  <LayoutDashboard className="w-4 h-4" /> My Library Dashboard
                </Link>
              </li>
              <li>
                <Link to="/design-system" className="flex items-center gap-2 py-2">
                  <Palette className="w-4 h-4 text-accent" /> UI Design System
                </Link>
              </li>
              <li className="pt-1 border-t border-base-200">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-error hover:bg-error/10 font-bold py-2 rounded-xl"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="flex items-center gap-2 pl-2 border-l border-base-200">
            <Link to="/login" className="btn btn-ghost btn-sm gap-1.5 font-semibold text-xs">
              <LogIn className="w-4 h-4" /> Sign In
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm gap-1.5 font-semibold text-xs rounded-xl shadow-sm">
              <UserPlus className="w-4 h-4" /> Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
