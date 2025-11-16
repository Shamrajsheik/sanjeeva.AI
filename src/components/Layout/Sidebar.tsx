import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Calendar, FileText, Brain, Pill, Video, Users, 
  Activity, Shield, Settings, LogOut, ChevronLeft, ChevronRight,
  Heart, Stethoscope, ClipboardList, MessageSquare, Bell,
  TrendingUp, Package, HelpCircle, Moon, Sun, Monitor, Search,
  AlertTriangle, MapPin
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { GlobalSearch } from '@/components/GlobalSearch';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: number;
  badgeVariant?: 'primary' | 'success' | 'warning' | 'error';
}

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  // Add keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Role-specific navigation items
  const getNavItems = (): NavItem[] => {
    if (!user) return [];

    switch (user.role) {
      case 'patient':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
          { id: 'emergency', label: 'Emergency', icon: AlertTriangle, path: '/emergency', badgeVariant: 'error' },
          { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/appointments', badge: 2, badgeVariant: 'primary' },
          { id: 'records', label: 'Health Records', icon: FileText, path: '/health-records' },
          { id: 'ai-diagnosis', label: 'AI Diagnosis', icon: Brain, path: '/ai-diagnosis' },
          { id: 'pharmacy', label: 'Pharmacy', icon: Pill, path: '/pharmacy', badge: 1, badgeVariant: 'warning' },
          { id: 'consultations', label: 'Consultations', icon: Video, path: '/consultations' },
          { id: 'hospitals', label: 'Find Hospitals', icon: MapPin, path: '/hospitals' },
          { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/messages', badge: 5, badgeVariant: 'error' },
        ];
      case 'doctor':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
          { id: 'patients', label: 'My Patients', icon: Users, path: '/patients', badge: 12 },
          { id: 'consultations', label: 'Consultations', icon: Video, path: '/consultations', badge: 3, badgeVariant: 'primary' },
          { id: 'schedule', label: 'Schedule', icon: Calendar, path: '/appointments' },
          { id: 'diagnosis', label: 'AI Diagnosis', icon: Brain, path: '/ai-diagnosis' },
          { id: 'hospitals', label: 'Hospitals', icon: MapPin, path: '/hospitals' },
          { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/messages', badge: 3, badgeVariant: 'primary' },
          { id: 'reports', label: 'Reports', icon: ClipboardList, path: '/reports' },
          { id: 'analytics', label: 'Analytics', icon: TrendingUp, path: '/analytics' },
        ];
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/admin' },
          { id: 'users', label: 'User Management', icon: Users, path: '/admin/users' },
          { id: 'analytics', label: 'Analytics', icon: Activity, path: '/admin/analytics' },
          { id: 'hospitals', label: 'Hospitals', icon: Shield, path: '/admin/hospitals' },
          { id: 'inventory', label: 'Inventory', icon: Package, path: '/admin/inventory' },
          { id: 'reports', label: 'System Reports', icon: FileText, path: '/admin/reports', badge: 2, badgeVariant: 'warning' },
          { id: 'settings', label: 'Settings', icon: Settings, path: '/admin/settings' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const isActive = (path: string) => location.pathname === path;

  const sidebarVariants = {
    expanded: { width: '280px' },
    collapsed: { width: '80px' },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  const themeOptions = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ];

  return (
    <motion.aside
      className={cn(
        'fixed left-0 top-0 h-full z-30',
        'bg-surface dark:bg-surface-100',
        'border-r border-surface-200 dark:border-surface-700',
        'shadow-xl'
      )}
      initial="expanded"
      animate={collapsed ? 'collapsed' : 'expanded'}
      variants={sidebarVariants}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-surface-200 dark:border-surface-700">
          <div className="flex items-center justify-between mb-3">
            <motion.div
              className="flex items-center gap-3"
              animate={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
            >
              <div className="relative">
                <motion.div
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-accent flex items-center justify-center"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <Heart className="h-5 w-5 text-white" />
                </motion.div>
              </div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h1 className="font-bold text-xl gradient-text">sanjeeva.AI</h1>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-200 transition-colors"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>
          
          {/* Search Button */}
          <button
            onClick={() => setShowSearch(true)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg',
              'bg-surface-100 dark:bg-surface-200 hover:bg-surface-200 dark:hover:bg-surface-300',
              'transition-all duration-200',
              collapsed && 'justify-center'
            )}
          >
            <Search className="h-5 w-5 text-text-tertiary" />
            {!collapsed && (
              <>
                <span className="text-sm text-text-secondary">Search...</span>
                <kbd className="ml-auto px-2 py-0.5 text-xs bg-surface-200 dark:bg-surface-300 rounded">⌘K</kbd>
              </>
            )}
          </button>
        </div>

        {/* User Profile */}
        <div className="p-4 border-b border-surface-200 dark:border-surface-700">
          <div className={cn(
            'flex items-center gap-3',
            collapsed && 'justify-center'
          )}>
            <Avatar
              src={user?.avatar}
              name={user?.name}
              size="md"
              status="online"
              interactive
            />
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  className="flex-1"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                >
                  <p className="font-medium text-sm text-text-primary">{user?.name}</p>
                  <p className="text-xs text-text-tertiary capitalize">{user?.role}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item, index) => (
            <motion.div
              key={item.id}
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.05 }}
              onHoverStart={() => setHoveredItem(item.id)}
              onHoverEnd={() => setHoveredItem(null)}
            >
              <Link
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                  'hover:bg-surface-100 dark:hover:bg-surface-200',
                  isActive(item.path) && 'bg-brand/10 text-brand-dark dark:bg-brand/20 dark:text-brand-light',
                  collapsed && 'justify-center'
                )}
              >
                <div className="relative">
                  <item.icon className={cn(
                    'h-5 w-5',
                    isActive(item.path) ? 'text-brand' : 'text-text-secondary'
                  )} />
                  {collapsed && item.badge && (
                    <span className="absolute -top-2 -right-2 h-2 w-2 bg-status-error rounded-full animate-pulse" />
                  )}
                </div>
                
                <AnimatePresence>
                  {!collapsed && (
                    <motion.div
                      className="flex-1 flex items-center justify-between"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                    >
                      <span className="text-sm font-medium">{item.label}</span>
                      {item.badge && (
                        <Badge size="sm" variant={item.badgeVariant || 'default'}>
                          {item.badge}
                        </Badge>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tooltip for collapsed state */}
                {collapsed && hoveredItem === item.id && (
                  <motion.div
                    className="absolute left-full ml-2 px-3 py-2 bg-surface-900 dark:bg-surface-100 text-text-inverse dark:text-text-primary text-sm rounded-lg shadow-xl whitespace-nowrap z-50"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    {item.label}
                    {item.badge && (
                      <Badge size="sm" variant={item.badgeVariant || 'default'} className="ml-2">
                        {item.badge}
                      </Badge>
                    )}
                  </motion.div>
                )}
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t border-surface-200 dark:border-surface-700 space-y-2">
          {/* Theme Switcher */}
          <div className={cn(
            'flex items-center gap-2 p-2 rounded-lg bg-surface-100 dark:bg-surface-200',
            collapsed && 'justify-center'
          )}>
            {collapsed ? (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-lg hover:bg-surface-200 dark:hover:bg-surface-300 transition-colors"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            ) : (
              <div className="flex gap-1 w-full">
                {themeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setTheme(option.value as any)}
                    className={cn(
                      'flex-1 p-2 rounded-lg transition-all duration-200',
                      theme === option.value
                        ? 'bg-brand text-brand-contrast'
                        : 'hover:bg-surface-200 dark:hover:bg-surface-300'
                    )}
                    title={option.label}
                  >
                    <option.icon className="h-4 w-4 mx-auto" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Help & Logout */}
          <div className="space-y-1">
            <button className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200',
              'hover:bg-surface-100 dark:hover:bg-surface-200 text-text-secondary',
              collapsed && 'justify-center'
            )}>
              <HelpCircle className="h-5 w-5" />
              {!collapsed && <span className="text-sm">Help & Support</span>}
            </button>
            
            <button
              onClick={logout}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200',
                'hover:bg-status-error/10 text-status-error',
                collapsed && 'justify-center'
              )}
            >
              <LogOut className="h-5 w-5" />
              {!collapsed && <span className="text-sm font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </div>
      
      {/* Global Search Modal */}
      <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </motion.aside>
  );
};

