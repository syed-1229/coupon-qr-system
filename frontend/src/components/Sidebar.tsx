import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Megaphone,
  Ticket,
  QrCode,
  CheckCircle,
  LogOut,
  ScanLine,
  ChevronRight,
} from 'lucide-react';
import { useLogout, useCurrentAdmin } from '../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/coupons', label: 'Coupons', icon: Ticket },
  { to: '/qr-download', label: 'QR Downloads', icon: QrCode },
  { to: '/verify', label: 'Verify Coupon', icon: CheckCircle },
  { to: '/scan-logs', label: 'Scan Logs', icon: ScanLine },
];

interface SidebarProps {
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const logout = useLogout();
  const admin = useCurrentAdmin();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-gray-900 transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-16'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-700/50">
        <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <QrCode size={18} className="text-white" />
        </div>
        {isOpen && (
          <div className="overflow-hidden">
            <p className="font-bold text-white text-sm leading-tight">Coupon QR</p>
            <p className="text-gray-400 text-xs">Management System</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/60'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {isOpen && (
              <span className="text-sm font-medium flex-1 truncate">{label}</span>
            )}
            {isOpen && (
              <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Admin Profile + Logout */}
      <div className="border-t border-gray-700/50 p-3 space-y-2">
        {isOpen && admin && (
          <div className="px-2 py-2">
            <p className="text-xs text-gray-400 truncate">{admin.email}</p>
            <p className="text-xs text-gray-500 capitalize">{admin.role}</p>
          </div>
        )}
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-all duration-150"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {isOpen && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
};
