/**
 * PolyLib - Role-Based Sidebar Navigation Component
 * Adaptive sidebar menus for Student, Librarian, and Admin portals.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  BookOpen, 
  BookPlus, 
  Users, 
  History, 
  Receipt, 
  Shield, 
  Settings, 
  BarChart3, 
  Layers, 
  BookmarkCheck,
  Palette,
  RotateCcw,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SidebarNav({ activeTab, setActiveTab }) {
  const { user } = useAuth();

  const studentLinks = [
    { id: 'student-dashboard', label: 'Student Control Center', icon: BookmarkCheck },
    { id: 'catalog', label: 'Browse Catalog', icon: BookOpen },
    { id: 'loans', label: 'My Active Loans', icon: History },
    { id: 'fines', label: 'Fines & Payments', icon: Receipt },
  ];

  const librarianLinks = [
    { id: 'librarian-dashboard', label: 'Librarian Command Desk', icon: UserCheck },
    { id: 'add-book', label: 'Manage & Add Books', icon: BookPlus },
    { id: 'requests', label: 'Loan Approvals & Requests', icon: BookmarkCheck },
    { id: 'desk', label: 'Issue & Return Desk', icon: RotateCcw },
    { id: 'members', label: 'Student Directory', icon: Users },
    { id: 'reports', label: 'Circulation Reports', icon: BarChart3 },
    { id: 'catalog', label: 'Browse Public Catalog', icon: BookOpen },
  ];

  const adminLinks = [
    { id: 'admin-analytics', label: 'System Analytics', icon: BarChart3 },
    { id: 'admin-users', label: 'Users & Roles', icon: Users },
    { id: 'admin-librarians', label: 'Librarians Staff', icon: UserCheck },
    { id: 'admin-reviews', label: 'Reviews Moderation', icon: Layers },
    { id: 'admin-reservations', label: 'Reservations Queue', icon: BookmarkCheck },
    { id: 'admin-settings', label: 'System Settings', icon: Settings },
    { id: 'admin-backup', label: 'Backup & Restore', icon: Shield },
    { id: 'admin-audit', label: 'System Audit Logs', icon: History },
    { id: 'catalog', label: 'Browse Catalog', icon: BookOpen },
  ];

  const roleMenus = {
    student: { title: 'Student Portal', links: studentLinks },
    librarian: { title: 'Librarian Console', links: librarianLinks },
    admin: { title: 'Admin Command', links: adminLinks }
  };

  const currentMenu = roleMenus[user?.role || 'student'];

  return (
    <aside className="w-full lg:w-64 bg-base-100 border border-base-300 rounded-2xl p-4 space-y-6 shrink-0 h-fit">
      {/* Role Title Header */}
      <div className="pb-3 border-b border-base-200">
        <span className="text-xs uppercase font-extrabold tracking-wider text-base-content/50">
          {currentMenu.title}
        </span>
      </div>

      {/* Primary Navigation Menu */}
      <nav className="space-y-1">
        {currentMenu.links.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-primary text-primary-content shadow-sm'
                  : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* System Showcase Link Shortcut */}
      <div className="pt-4 border-t border-base-200 space-y-1">
        <span className="text-[10px] uppercase font-bold text-base-content/40 tracking-wider px-3 block mb-1">
          Design System
        </span>
        <button
          onClick={() => setActiveTab('design-system')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'design-system'
              ? 'bg-accent text-accent-content shadow-sm'
              : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'
          }`}
        >
          <Palette className="w-4 h-4 text-accent shrink-0" />
          <span>UI Design System Showcase</span>
        </button>
      </div>
    </aside>
  );
}
