import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import { useCurrentAdmin } from '../hooks/useAuth';

interface HeaderProps {
  title: string;
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, onMenuToggle }) => {
  const admin = useCurrentAdmin();

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-xl font-bold text-gray-800">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-500">
            <Search size={16} />
            <span>Press / to search</span>
          </div>
          <button className="relative p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
              {admin?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-semibold text-gray-700 truncate max-w-[120px]">
                {admin?.email}
              </p>
              <p className="text-xs text-gray-400 capitalize">{admin?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
