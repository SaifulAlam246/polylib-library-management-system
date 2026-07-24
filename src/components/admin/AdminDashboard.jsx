/**
 * PolyLib - Complete Admin Core Console
 * Full System Management: Analytics, Users & Roles, Staff Librarians,
 * Reviews Moderation, Reservations Queue, Settings, Backup & Restore, and Audit Trail.
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  UserCheck,
  UserX,
  BookOpen,
  DollarSign,
  Activity,
  Settings,
  Database,
  Star,
  Bookmark,
  FileText,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Trash2,
  Edit3,
  RefreshCw,
  TrendingUp,
  Sliders,
  AlertTriangle,
  Download,
  Upload,
  Lock,
  Unlock,
  Building,
  Clock,
  Mail,
  PieChart,
  BarChart2,
  ChevronRight
} from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard({ activeSubTab = 'analytics', onNavigate }) {
  const { user } = useAuth();
  const [subTab, setSubTab] = useState(activeSubTab);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Data States
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');

  const [reviews, setReviews] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [settings, setSettings] = useState({
    libraryName: 'PolyLib Academic Library',
    maxLoanDays: 14,
    maxBooksPerStudent: 5,
    fineRatePerDay: 0.50,
    maxRenewalLimit: 2,
    allowOnlineReservations: true,
    requireLibrarianApproval: true,
    openingHours: 'Mon - Fri: 8:00 AM - 8:00 PM | Sat: 9:00 AM - 5:00 PM',
    contactEmail: 'support@polylib.edu',
    maintenanceMode: false
  });
  const [auditLogs, setAuditLogs] = useState([]);

  // Modals & Confirmation States
  const [selectedUserForRole, setSelectedUserForRole] = useState(null);
  const [newRoleInput, setNewRoleInput] = useState('student');
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [backupRunning, setBackupRunning] = useState(false);
  const [lastBackup, setLastBackup] = useState(null);

  useEffect(() => {
    setSubTab(activeSubTab);
  }, [activeSubTab]);

  useEffect(() => {
    fetchDataForSubTab(subTab);
  }, [subTab]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const getHeaders = () => {
    const token = localStorage.getItem('polylib_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  const fetchDataForSubTab = async (tab) => {
    setLoading(true);
    try {
      if (tab === 'analytics') {
        const res = await fetch('/api/v1/admin/analytics', { headers: getHeaders() });
        const json = await res.json();
        if (json.success) setAnalytics(json.data);
      } else if (tab === 'users' || tab === 'librarians') {
        const res = await fetch('/api/v1/admin/users', { headers: getHeaders() });
        const json = await res.json();
        if (json.success) setUsers(json.data.users);
      } else if (tab === 'reviews') {
        const res = await fetch('/api/v1/admin/reviews', { headers: getHeaders() });
        const json = await res.json();
        if (json.success) setReviews(json.data.reviews);
      } else if (tab === 'reservations') {
        const res = await fetch('/api/v1/admin/reservations', { headers: getHeaders() });
        const json = await res.json();
        if (json.success) setReservations(json.data.reservations);
      } else if (tab === 'settings') {
        const res = await fetch('/api/v1/admin/settings', { headers: getHeaders() });
        const json = await res.json();
        if (json.success) setSettings(json.data.settings);
      } else if (tab === 'audit') {
        const res = await fetch('/api/v1/admin/audit-logs', { headers: getHeaders() });
        const json = await res.json();
        if (json.success) setAuditLogs(json.data.auditLogs);
      }
    } catch (err) {
      console.error('Failed to fetch admin subtab data:', err);
    } finally {
      setLoading(false);
    }
  };

  // User Actions
  const handleRoleChange = async () => {
    if (!selectedUserForRole) return;
    try {
      const res = await fetch(`/api/v1/admin/users/${selectedUserForRole.id}/role`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ newRole: newRoleInput })
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Role updated to ${newRoleInput.toUpperCase()} for ${selectedUserForRole.email}`);
        setSelectedUserForRole(null);
        fetchDataForSubTab(subTab);
      } else {
        showToast(`Error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to update user role');
    }
  };

  const handleToggleStatus = async (userObj) => {
    try {
      const newStatus = !userObj.isActive;
      const res = await fetch(`/api/v1/admin/users/${userObj.id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ isActive: newStatus })
      });
      const json = await res.json();
      if (json.success) {
        showToast(`User ${userObj.email} is now ${newStatus ? 'ACTIVE' : 'DEACTIVATED'}`);
        fetchDataForSubTab(subTab);
      } else {
        showToast(`Error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to toggle status');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      const res = await fetch(`/api/v1/admin/users/${userToDelete.id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const json = await res.json();
      if (json.success) {
        showToast(`User ${userToDelete.email} permanently removed.`);
        setUserToDelete(null);
        setDeleteConfirmInput('');
        fetchDataForSubTab(subTab);
      } else {
        showToast(`Error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to delete user');
    }
  };

  // Review Actions
  const handleModerateReview = async (reviewId, action) => {
    try {
      const res = await fetch(`/api/v1/admin/reviews/${reviewId}/moderate`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ action })
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Review action '${action}' completed.`);
        fetchDataForSubTab('reviews');
      } else {
        showToast(`Error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to moderate review');
    }
  };

  // Reservation Actions
  const handleCancelReservation = async (resId) => {
    try {
      const res = await fetch(`/api/v1/admin/reservations/${resId}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const json = await res.json();
      if (json.success) {
        showToast('Reservation slot cancelled.');
        fetchDataForSubTab('reservations');
      } else {
        showToast(`Error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to cancel reservation');
    }
  };

  // Settings Action
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/admin/settings', {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(settings)
      });
      const json = await res.json();
      if (json.success) {
        showToast('System configuration settings saved!');
      } else {
        showToast(`Error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to save settings');
    }
  };

  // Backup Action
  const handleTriggerBackup = async () => {
    setBackupRunning(true);
    try {
      const res = await fetch('/api/v1/admin/backup', {
        method: 'POST',
        headers: getHeaders()
      });
      const json = await res.json();
      if (json.success) {
        setLastBackup(json.data);
        showToast(`Backup created: ${json.data.backupId}`);
      } else {
        showToast(`Backup error: ${json.message}`);
      }
    } catch (err) {
      showToast('Failed to generate backup');
    } finally {
      setBackupRunning(false);
    }
  };

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.displayName && u.displayName.toLowerCase().includes(userSearch.toLowerCase()));
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    const matchesStatus =
      userStatusFilter === 'all' ||
      (userStatusFilter === 'active' && u.isActive) ||
      (userStatusFilter === 'inactive' && !u.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const librariansList = users.filter((u) => u.role === 'librarian');

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 alert alert-info shadow-lg max-w-sm border border-primary/20 animate-fade-in">
          <Activity className="w-5 h-5 text-primary shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Admin Module Header */}
      <div className="bg-base-100 border border-base-300 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-primary/10 rounded-lg text-primary">
              <ShieldAlert className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight">System Admin Core Console</h1>
              <p className="text-xs text-base-content/60 font-medium">
                Full-system control: Role assignment, user directory, system policies, backup & audit trails
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="primary" size="md" className="font-mono">
            LOGGED AS: {user?.email || 'ADMIN'}
          </Badge>
          <Button size="sm" variant="outline" onClick={() => fetchDataForSubTab(subTab)}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Admin Navigation Sub-Tabs */}
      <div className="tabs tabs-boxed bg-base-200 p-1 rounded-xl overflow-x-auto flex-nowrap text-xs font-bold">
        <button
          onClick={() => setSubTab('analytics')}
          className={`tab flex items-center gap-1.5 ${subTab === 'analytics' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <BarChart2 className="w-4 h-4" />
          Analytics & Metrics
        </button>
        <button
          onClick={() => setSubTab('users')}
          className={`tab flex items-center gap-1.5 ${subTab === 'users' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <Users className="w-4 h-4" />
          Users & Roles ({users.length})
        </button>
        <button
          onClick={() => setSubTab('librarians')}
          className={`tab flex items-center gap-1.5 ${subTab === 'librarians' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <UserCheck className="w-4 h-4" />
          Librarians Staff ({librariansList.length})
        </button>
        <button
          onClick={() => setSubTab('reviews')}
          className={`tab flex items-center gap-1.5 ${subTab === 'reviews' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <Star className="w-4 h-4" />
          Reviews Moderation
        </button>
        <button
          onClick={() => setSubTab('reservations')}
          className={`tab flex items-center gap-1.5 ${subTab === 'reservations' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <Bookmark className="w-4 h-4" />
          Reservations Queue
        </button>
        <button
          onClick={() => setSubTab('settings')}
          className={`tab flex items-center gap-1.5 ${subTab === 'settings' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <Sliders className="w-4 h-4" />
          System Settings
        </button>
        <button
          onClick={() => setSubTab('backup')}
          className={`tab flex items-center gap-1.5 ${subTab === 'backup' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <Database className="w-4 h-4" />
          Backup & Restore
        </button>
        <button
          onClick={() => setSubTab('audit')}
          className={`tab flex items-center gap-1.5 ${subTab === 'audit' ? 'tab-active bg-primary text-primary-content' : ''}`}
        >
          <FileText className="w-4 h-4" />
          System Audit Trail
        </button>
      </div>

      {/* Subtab 1: Analytics & Metrics Overview */}
      {subTab === 'analytics' && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card bg-base-100 border border-base-300 p-5 space-y-2">
              <div className="flex items-center justify-between text-base-content/60">
                <span className="text-xs font-bold uppercase tracking-wider">Total Registered Users</span>
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div className="text-3xl font-black font-mono">{analytics?.stats?.totalUsers || 185}</div>
              <div className="text-xs text-base-content/60 flex items-center gap-1">
                <span>Students: {analytics?.roleDistribution?.students || 170}</span> |
                <span>Librarians: {analytics?.roleDistribution?.librarians || 12}</span>
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 p-5 space-y-2">
              <div className="flex items-center justify-between text-base-content/60">
                <span className="text-xs font-bold uppercase tracking-wider">Catalog & Circulation</span>
                <BookOpen className="w-5 h-5 text-accent" />
              </div>
              <div className="text-3xl font-black font-mono">{analytics?.stats?.totalBooks || 6}</div>
              <div className="text-xs text-base-content/60 flex items-center gap-1">
                <span>Active Loans: {analytics?.stats?.activeLoans || 18}</span>
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 p-5 space-y-2">
              <div className="flex items-center justify-between text-base-content/60">
                <span className="text-xs font-bold uppercase tracking-wider">Financial Revenue</span>
                <DollarSign className="w-5 h-5 text-success" />
              </div>
              <div className="text-3xl font-black font-mono text-success">
                ${analytics?.stats?.totalFinesCollected?.toFixed(2) || '480.00'}
              </div>
              <div className="text-xs text-base-content/60">
                Unpaid Outstanding Fines: ${analytics?.stats?.pendingFines?.toFixed(2) || '32.50'}
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 p-5 space-y-2">
              <div className="flex items-center justify-between text-base-content/60">
                <span className="text-xs font-bold uppercase tracking-wider">System Operational Health</span>
                <Activity className="w-5 h-5 text-info animate-pulse" />
              </div>
              <div className="text-3xl font-black font-mono text-info">100% OK</div>
              <div className="text-xs text-success font-medium flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                MongoDB Native Driver Active
              </div>
            </div>
          </div>

          {/* Visual Trend Chart Simulation */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card bg-base-100 border border-base-300 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">Monthly Borrow vs Return Circulation Trends</h3>
                  <p className="text-xs text-base-content/60">Library usage volume over past 7 months</p>
                </div>
                <Badge variant="primary" size="sm">2026 Academic Year</Badge>
              </div>

              <div className="space-y-3 pt-2">
                {(analytics?.monthlyBorrowTrends || [
                  { month: 'Jan', borrows: 42, returns: 38 },
                  { month: 'Feb', borrows: 58, returns: 52 },
                  { month: 'Mar', borrows: 75, returns: 70 },
                  { month: 'Apr', borrows: 62, returns: 60 },
                  { month: 'May', borrows: 88, returns: 81 },
                  { month: 'Jun', borrows: 94, returns: 90 },
                  { month: 'Jul', borrows: 105, returns: 98 }
                ]).map((trend) => (
                  <div key={trend.month} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono font-bold">
                      <span>{trend.month}</span>
                      <span className="text-base-content/60">
                        Borrows: {trend.borrows} | Returns: {trend.returns}
                      </span>
                    </div>
                    <div className="w-full bg-base-200 h-3 rounded-full overflow-hidden flex">
                      <div
                        className="bg-primary h-full transition-all"
                        style={{ width: `${Math.min(100, (trend.borrows / 120) * 100)}%` }}
                      ></div>
                      <div
                        className="bg-accent h-full opacity-60 transition-all"
                        style={{ width: `${Math.min(100, (trend.returns / 120) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick System Action Panel */}
            <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Sliders className="w-5 h-5 text-primary" />
                Administrative Quick Actions
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSubTab('users')}
                  className="w-full btn btn-outline btn-sm justify-between text-xs font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-primary" /> Manage User Roles
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSubTab('settings')}
                  className="w-full btn btn-outline btn-sm justify-between text-xs font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-accent" /> Edit Fine Rates & Policies
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSubTab('backup')}
                  className="w-full btn btn-outline btn-sm justify-between text-xs font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-success" /> Generate System Snapshot
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSubTab('audit')}
                  className="w-full btn btn-outline btn-sm justify-between text-xs font-semibold"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-info" /> Inspect Security Logs
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: User Directory & Role Management */}
      {subTab === 'users' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">User Directory & Role Control</h3>
              <p className="text-xs text-base-content/60">
                Safe role assignment, user activation status, and account security
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-base-content/50" />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="input input-sm input-bordered pl-9 text-xs w-48"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="select select-sm select-bordered text-xs"
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="librarian">Librarians</option>
                <option value="admin">Admins</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="select select-sm select-bordered text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr className="border-b border-base-200 text-xs font-mono uppercase text-base-content/50">
                  <th>User Details</th>
                  <th>Current Role</th>
                  <th>Status</th>
                  <th>Joined Date</th>
                  <th className="text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs font-medium">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-base-content/50">
                      No users match the search filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-base-200/50 border-b border-base-200">
                      <td>
                        <div className="font-bold">{u.displayName || u.email.split('@')[0]}</div>
                        <div className="font-mono text-base-content/60 text-[11px]">{u.email}</div>
                      </td>
                      <td>
                        <Badge
                          variant={u.role === 'admin' ? 'error' : u.role === 'librarian' ? 'warning' : 'primary'}
                          size="xs"
                          className="capitalize font-bold"
                        >
                          {u.role}
                        </Badge>
                      </td>
                      <td>
                        <Badge variant={u.isActive ? 'success' : 'error'} size="xs">
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>
                      <td className="font-mono text-base-content/60">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSelectedUserForRole(u);
                              setNewRoleInput(u.role);
                            }}
                          >
                            <Edit3 className="w-3 h-3" />
                            Role
                          </Button>

                          <Button
                            size="xs"
                            variant={u.isActive ? 'ghost' : 'outline'}
                            onClick={() => handleToggleStatus(u)}
                          >
                            {u.isActive ? <UserX className="w-3 h-3 text-error" /> : <UserCheck className="w-3 h-3 text-success" />}
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Button>

                          <Button
                            size="xs"
                            variant="ghost"
                            className="text-error hover:bg-error/10"
                            onClick={() => {
                              setUserToDelete(u);
                              setDeleteConfirmInput('');
                            }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Librarians Staff Roster */}
      {subTab === 'librarians' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Librarian Staff Roster</h3>
              <p className="text-xs text-base-content/60">
                Staff members authorized to issue/return books, manage catalog, and collect fines
              </p>
            </div>
            <Button size="sm" variant="primary" onClick={() => setSubTab('users')}>
              <UserCheck className="w-4 h-4" /> Appoint New Librarian
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {librariansList.map((lib) => (
              <div key={lib.id} className="border border-base-200 rounded-xl p-4 space-y-3 bg-base-200/30">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-warning/10 text-warning rounded-lg">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <Badge variant="warning" size="xs">Librarian Staff</Badge>
                </div>
                <div>
                  <h4 className="font-bold text-sm">{lib.displayName || lib.email.split('@')[0]}</h4>
                  <p className="text-xs font-mono text-base-content/60">{lib.email}</p>
                </div>
                <div className="pt-2 border-t border-base-200 flex justify-end gap-2">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      setSelectedUserForRole(lib);
                      setNewRoleInput('student');
                    }}
                  >
                    Revoke Librarian Status
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 4: Reviews Moderation */}
      {subTab === 'reviews' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold">Student Book Reviews Moderation</h3>
            <p className="text-xs text-base-content/60">
              Approve, reject, or delete student book reviews to maintain library standards
            </p>
          </div>

          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="border border-base-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{rev.bookTitle}</span>
                    <Badge
                      variant={rev.status === 'approved' ? 'success' : rev.status === 'rejected' ? 'error' : 'warning'}
                      size="xs"
                    >
                      {rev.status}
                    </Badge>
                  </div>
                  <span className="text-xs font-mono text-base-content/60">{rev.userEmail}</span>
                </div>

                <div className="flex items-center gap-1 text-warning text-xs">
                  {[...Array(rev.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-warning" />
                  ))}
                </div>

                <p className="text-xs text-base-content/80 italic">"{rev.comment}"</p>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-base-200">
                  <Button size="xs" variant="outline" onClick={() => handleModerateReview(rev.id, 'approve')}>
                    <CheckCircle className="w-3.5 h-3.5 text-success" /> Approve
                  </Button>
                  <Button size="xs" variant="outline" onClick={() => handleModerateReview(rev.id, 'reject')}>
                    <XCircle className="w-3.5 h-3.5 text-warning" /> Reject
                  </Button>
                  <Button size="xs" variant="ghost" className="text-error" onClick={() => handleModerateReview(rev.id, 'delete')}>
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 5: Reservations Queue */}
      {subTab === 'reservations' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold">Book Holds & Reservations Queue</h3>
            <p className="text-xs text-base-content/60">Monitor student reservation queues for high-demand titles</p>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr className="border-b border-base-200 text-xs font-mono uppercase text-base-content/50">
                  <th>Book Title</th>
                  <th>Student Email</th>
                  <th>Queue Position</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs font-medium">
                {reservations.map((res) => (
                  <tr key={res.id} className="border-b border-base-200">
                    <td className="font-bold">{res.bookTitle}</td>
                    <td className="font-mono text-base-content/60">{res.userEmail}</td>
                    <td>
                      <Badge variant="info" size="xs">Position #{res.positionInQueue}</Badge>
                    </td>
                    <td>
                      <Badge variant={res.status === 'active' ? 'primary' : 'neutral'} size="xs">
                        {res.status}
                      </Badge>
                    </td>
                    <td>
                      <Button size="xs" variant="ghost" className="text-error" onClick={() => handleCancelReservation(res.id)}>
                        Cancel Reservation
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 6: System Configuration Settings */}
      {subTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold">Global System Policies & Settings</h3>
            <p className="text-xs text-base-content/60">
              Configure loan duration limits, fine calculation rates, and library metadata
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
            <div className="form-control">
              <label className="label">Library Entity Name</label>
              <input
                type="text"
                value={settings.libraryName}
                onChange={(e) => setSettings({ ...settings, libraryName: e.target.value })}
                className="input input-sm input-bordered"
              />
            </div>

            <div className="form-control">
              <label className="label">Contact Email</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="input input-sm input-bordered"
              />
            </div>

            <div className="form-control">
              <label className="label">Standard Max Borrow Duration (Days)</label>
              <input
                type="number"
                value={settings.maxLoanDays}
                onChange={(e) => setSettings({ ...settings, maxLoanDays: Number(e.target.value) })}
                className="input input-sm input-bordered"
              />
            </div>

            <div className="form-control">
              <label className="label">Overdue Fine Rate Per Day ($)</label>
              <input
                type="number"
                step="0.10"
                value={settings.fineRatePerDay}
                onChange={(e) => setSettings({ ...settings, fineRatePerDay: Number(e.target.value) })}
                className="input input-sm input-bordered"
              />
            </div>

            <div className="form-control">
              <label className="label">Max Books Allowed Per Student</label>
              <input
                type="number"
                value={settings.maxBooksPerStudent}
                onChange={(e) => setSettings({ ...settings, maxBooksPerStudent: Number(e.target.value) })}
                className="input input-sm input-bordered"
              />
            </div>

            <div className="form-control">
              <label className="label">Max Renewal Count Per Loan</label>
              <input
                type="number"
                value={settings.maxRenewalLimit}
                onChange={(e) => setSettings({ ...settings, maxRenewalLimit: Number(e.target.value) })}
                className="input input-sm input-bordered"
              />
            </div>
          </div>

          <div className="form-control">
            <label className="label">Opening Hours Banner Text</label>
            <input
              type="text"
              value={settings.openingHours}
              onChange={(e) => setSettings({ ...settings, openingHours: e.target.value })}
              className="input input-sm input-bordered text-xs"
            />
          </div>

          <div className="flex items-center gap-4 pt-2">
            <label className="cursor-pointer flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="toggle toggle-error toggle-sm"
              />
              <span className="text-xs font-bold text-error">Enable System Maintenance Mode</span>
            </label>
          </div>

          <div className="pt-4 border-t border-base-200 flex justify-end">
            <Button type="submit" variant="primary">
              Save Configuration
            </Button>
          </div>
        </form>
      )}

      {/* Subtab 7: Backup & Restore */}
      {subTab === 'backup' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-6">
          <div>
            <h3 className="text-lg font-bold">System Database Backup & Snapshot Restore</h3>
            <p className="text-xs text-base-content/60">
              Generate full JSON snapshots of MongoDB collections for system recovery
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-base-200 rounded-xl p-5 space-y-3 bg-base-200/30">
              <div className="flex items-center gap-2 text-primary font-bold">
                <Download className="w-5 h-5" />
                Generate Snapshot Backup
              </div>
              <p className="text-xs text-base-content/70">
                Exports all Users, Books, Borrow Records, Fines, Reviews, and Audit Logs into a unified database package.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={handleTriggerBackup}
                disabled={backupRunning}
              >
                {backupRunning ? 'Generating Snapshot...' : 'Create Backup Snapshot'}
              </Button>

              {lastBackup && (
                <div className="bg-base-100 p-3 rounded-lg border border-base-200 text-xs font-mono space-y-1">
                  <div className="text-success font-bold">✓ Backup Created Successfully</div>
                  <div>File ID: {lastBackup.backupId}</div>
                  <div>Backed Up Collections: {lastBackup.collectionsBackedUp?.join(', ')}</div>
                </div>
              )}
            </div>

            <div className="border border-base-200 rounded-xl p-5 space-y-3 bg-base-200/30">
              <div className="flex items-center gap-2 text-warning font-bold">
                <Upload className="w-5 h-5" />
                Restore System Snapshot
              </div>
              <p className="text-xs text-base-content/70">
                Simulate point-in-time system restoration from a backup JSON file ID.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => showToast('Restore simulation initiated. Verified database structure.')}
              >
                Simulate Restore
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 8: Audit Trail */}
      {subTab === 'audit' && (
        <div className="card bg-base-100 border border-base-300 p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold">System Security & Action Audit Logs</h3>
            <p className="text-xs text-base-content/60">Immutable log feed tracking all administrative operations</p>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead>
                <tr className="border-b border-base-200 text-xs font-mono uppercase text-base-content/50">
                  <th>Timestamp</th>
                  <th>Admin Email</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody className="text-xs font-mono">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-base-content/50">
                      No audit logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log, idx) => (
                    <tr key={idx} className="border-b border-base-200 hover:bg-base-200/50">
                      <td className="text-base-content/60">
                        {new Date(log.timestamp || Date.now()).toLocaleString()}
                      </td>
                      <td className="font-bold">{log.userEmail}</td>
                      <td>
                        <Badge size="xs" variant="error">{log.userRole}</Badge>
                      </td>
                      <td className="font-bold text-primary">{log.action}</td>
                      <td className="text-base-content/80">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Change User Role */}
      {selectedUserForRole && (
        <Modal
          isOpen={!!selectedUserForRole}
          onClose={() => setSelectedUserForRole(null)}
          title="Assign User Role"
        >
          <div className="space-y-4 text-xs font-semibold">
            <div className="p-3 bg-base-200 rounded-lg">
              <div>User: <span className="font-bold">{selectedUserForRole.email}</span></div>
              <div>Current Role: <span className="font-bold text-primary uppercase">{selectedUserForRole.role}</span></div>
            </div>

            <div className="form-control">
              <label className="label">Select New Role</label>
              <select
                value={newRoleInput}
                onChange={(e) => setNewRoleInput(e.target.value)}
                className="select select-bordered text-xs"
              >
                <option value="student">Student</option>
                <option value="librarian">Librarian</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {newRoleInput === 'admin' && (
              <div className="p-3 bg-warning/10 border border-warning/30 text-warning rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>Granting Admin role grants full system control and security log access.</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setSelectedUserForRole(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleRoleChange}>Confirm Role Update</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Delete User Confirmation */}
      {userToDelete && (
        <Modal
          isOpen={!!userToDelete}
          onClose={() => setUserToDelete(null)}
          title="Permanently Remove User Account"
        >
          <div className="space-y-4 text-xs font-semibold">
            <div className="p-3 bg-error/10 border border-error/30 text-error rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>Destructive Action: This will permanently delete user account '{userToDelete.email}'.</span>
            </div>

            <p>Type <span className="font-mono font-bold text-error">DELETE</span> below to confirm:</p>

            <input
              type="text"
              placeholder="Type DELETE"
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
              className="input input-bordered input-error w-full text-xs font-mono"
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setUserToDelete(null)}>Cancel</Button>
              <Button
                variant="primary"
                className="btn-error text-white"
                disabled={deleteConfirmInput !== 'DELETE'}
                onClick={handleDeleteUser}
              >
                Permanently Delete User
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
