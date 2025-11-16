import React, { useState } from 'react';
import { 
  Search, Bell, Settings, User, LogOut, 
  ChevronDown, Moon, Sun, Monitor 
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { GlobalSearch } from '@/components/GlobalSearch';
import { NotificationCenter, NotificationBell } from '@/components/NotificationCenter';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { motion, AnimatePresence } from 'framer-motion';

export const Header: React.FC = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const notificationCount = 5; // This would come from a context or API

  const themeOptions = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ];

  return (
    <>
      <header className="h-16 bg-surface dark:bg-surface-100 border-b border-surface-200 dark:border-surface-700 px-6 flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          {/* Search Button */}
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-3 px-4 py-2 bg-surface-100 dark:bg-surface-200 hover:bg-surface-200 dark:hover:bg-surface-300 rounded-lg transition-colors"
          >
            <Search className="h-4 w-4 text-text-tertiary" />
            <span className="text-sm text-text-secondary hidden sm:inline">Search...</span>
            <kbd className="hidden sm:inline px-2 py-0.5 text-xs bg-surface-200 dark:bg-surface-300 rounded">⌘K</kbd>
          </button>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <LanguageSwitcher />
          
          {/* Theme Switcher */}
          <div className="flex items-center gap-1 p-1 bg-surface-100 dark:bg-surface-200 rounded-lg">
            {themeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setTheme(option.value as any)}
                className={`p-1.5 rounded transition-colors ${
                  theme === option.value
                    ? 'bg-brand text-brand-contrast'
                    : 'hover:bg-surface-200 dark:hover:bg-surface-300 text-text-secondary'
                }`}
                title={option.label}
              >
                <option.icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          {/* Notifications */}
          <NotificationBell onClick={() => setShowNotifications(true)} count={notificationCount} />

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
            >
              <Avatar
                src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}`}
                name={user?.name || 'User'}
                size="sm"
              />
              <span className="text-sm font-medium text-text-primary hidden sm:inline">
                {user?.name}
              </span>
              <ChevronDown className="h-4 w-4 text-text-secondary" />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {showUserMenu && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-56 bg-surface dark:bg-surface-100 rounded-xl shadow-lg border border-surface-200 dark:border-surface-700 z-40"
                  >
                    <div className="p-4 border-b border-surface-200 dark:border-surface-700">
                      <p className="font-medium text-text-primary">{user?.name}</p>
                      <p className="text-sm text-text-secondary">{user?.email}</p>
                      <Badge variant="primary" size="sm" className="mt-2">
                        {user?.role}
                      </Badge>
                    </div>
                    
                    <div className="p-2">
                      <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors">
                        <User className="h-4 w-4 text-text-secondary" />
                        <span className="text-sm text-text-primary">Profile</span>
                      </button>
                      <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors">
                        <Settings className="h-4 w-4 text-text-secondary" />
                        <span className="text-sm text-text-primary">Settings</span>
                      </button>
                      <div className="my-2 border-t border-surface-200 dark:border-surface-700" />
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-status-error/10 rounded-lg transition-colors"
                      >
                        <LogOut className="h-4 w-4 text-status-error" />
                        <span className="text-sm text-status-error font-medium">Logout</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
      
      {/* Notification Center */}
      <NotificationCenter isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
    </>
  );
};