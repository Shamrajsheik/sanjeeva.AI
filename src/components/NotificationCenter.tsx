import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, X, Check, AlertCircle, Info, Calendar,
  MessageCircle, Pill, FileText, Users, Video,
  Clock, ChevronRight, Settings, CheckCheck,
  Trash2, Archive, Filter
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/lib/utils';

interface Notification {
  id: string;
  type: 'appointment' | 'message' | 'medication' | 'record' | 'system' | 'alert';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  avatar?: string;
  actionUrl?: string;
  actionLabel?: string;
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'urgent'>('all');
  const { user } = useAuth();

  // Mock notifications
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'appointment',
        title: 'Appointment Reminder',
        message: 'Your appointment with Dr. Sarah Chen is tomorrow at 10:00 AM',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        read: false,
        priority: 'high',
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen',
        actionUrl: '/appointments',
        actionLabel: 'View Details',
      },
      {
        id: '2',
        type: 'message',
        title: 'New Message',
        message: 'Dr. Michael Ross sent you a message regarding your test results',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        read: false,
        priority: 'medium',
        avatar: 'https://ui-avatars.com/api/?name=Michael+Ross',
        actionUrl: '/messages',
        actionLabel: 'Read Message',
      },
      {
        id: '3',
        type: 'medication',
        title: 'Medication Refill',
        message: 'Your prescription for Lisinopril needs to be refilled soon',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        read: true,
        priority: 'medium',
        actionUrl: '/pharmacy',
        actionLabel: 'Order Now',
      },
      {
        id: '4',
        type: 'record',
        title: 'New Health Record',
        message: 'Your blood test results are now available',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
        read: true,
        priority: 'low',
        actionUrl: '/health-records',
        actionLabel: 'View Results',
      },
      {
        id: '5',
        type: 'alert',
        title: 'Health Alert',
        message: 'Your blood pressure reading is higher than normal. Please consult your doctor.',
        timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
        read: false,
        priority: 'urgent',
        actionUrl: '/ai-diagnosis',
        actionLabel: 'Get Help',
      },
      {
        id: '6',
        type: 'system',
        title: 'System Update',
        message: 'New features have been added to improve your experience',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
        read: true,
        priority: 'low',
      },
    ];
    setNotifications(mockNotifications);
  }, []);

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') return !notification.read;
    if (filter === 'urgent') return notification.priority === 'urgent' || notification.priority === 'high';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getTypeIcon = (type: Notification['type']) => {
    switch (type) {
      case 'appointment': return Calendar;
      case 'message': return MessageCircle;
      case 'medication': return Pill;
      case 'record': return FileText;
      case 'system': return Info;
      case 'alert': return AlertCircle;
      default: return Bell;
    }
  };

  const getTypeColor = (type: Notification['type']) => {
    switch (type) {
      case 'appointment': return 'text-blue-500 bg-blue-50 dark:bg-blue-500/10';
      case 'message': return 'text-green-500 bg-green-50 dark:bg-green-500/10';
      case 'medication': return 'text-orange-500 bg-orange-50 dark:bg-orange-500/10';
      case 'record': return 'text-purple-500 bg-purple-50 dark:bg-purple-500/10';
      case 'system': return 'text-gray-500 bg-gray-50 dark:bg-gray-500/10';
      case 'alert': return 'text-red-500 bg-red-50 dark:bg-red-500/10';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-500/10';
    }
  };

  const getPriorityColor = (priority: Notification['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return formatDate(date);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Notification Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-surface dark:bg-surface-100 shadow-2xl z-50"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-6 border-b border-surface-200 dark:border-surface-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-text-primary">Notifications</h2>
                    {unreadCount > 0 && (
                      <Badge variant="primary" size="sm">
                        {unreadCount} new
                      </Badge>
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-text-secondary" />
                  </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2">
                  {(['all', 'unread', 'urgent'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                        filter === tab
                          ? 'bg-brand text-brand-contrast'
                          : 'bg-surface-100 dark:bg-surface-200 text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions Bar */}
              <div className="px-6 py-3 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-brand hover:text-brand-dark transition-colors flex items-center gap-1"
                >
                  <CheckCheck className="h-4 w-4" />
                  Mark all as read
                </button>
                <button
                  onClick={clearAll}
                  className="text-sm text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear all
                </button>
              </div>

              {/* Notifications List */}
              <div className="flex-1 overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8">
                    <div className="w-16 h-16 bg-surface-100 dark:bg-surface-200 rounded-full flex items-center justify-center mb-4">
                      <Bell className="h-8 w-8 text-text-tertiary" />
                    </div>
                    <p className="text-text-primary font-medium mb-2">No notifications</p>
                    <p className="text-sm text-text-secondary text-center">
                      {filter === 'unread' 
                        ? 'You have no unread notifications'
                        : filter === 'urgent'
                        ? 'No urgent notifications'
                        : 'Your notification center is empty'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-surface-200 dark:divide-surface-700">
                    {filteredNotifications.map(notification => {
                      const Icon = getTypeIcon(notification.type);
                      const colorClass = getTypeColor(notification.type);
                      
                      return (
                        <motion.div
                          key={notification.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className={`p-4 hover:bg-surface-50 dark:hover:bg-surface-200/50 transition-colors ${
                            !notification.read ? 'bg-brand/5' : ''
                          }`}
                        >
                          <div className="flex gap-3">
                            {/* Icon or Avatar */}
                            {notification.avatar ? (
                              <Avatar
                                src={notification.avatar}
                                name={notification.title}
                                size="md"
                              />
                            ) : (
                              <div className={`p-2.5 rounded-lg ${colorClass}`}>
                                <Icon className="h-5 w-5" />
                              </div>
                            )}

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-1">
                                <h3 className="font-medium text-text-primary truncate">
                                  {notification.title}
                                </h3>
                                <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${getPriorityColor(notification.priority)}`} />
                                  {!notification.read && (
                                    <button
                                      onClick={() => markAsRead(notification.id)}
                                      className="p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded transition-colors"
                                    >
                                      <Check className="h-3 w-3 text-text-secondary" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              
                              <p className="text-sm text-text-secondary mb-2">
                                {notification.message}
                              </p>
                              
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-text-tertiary">
                                  {getTimeAgo(notification.timestamp)}
                                </span>
                                
                                {notification.actionUrl && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      markAsRead(notification.id);
                                      // Navigate to action URL
                                      window.location.href = notification.actionUrl;
                                    }}
                                    className="text-brand hover:text-brand-dark"
                                  >
                                    {notification.actionLabel || 'View'}
                                    <ChevronRight className="h-3 w-3 ml-1" />
                                  </Button>
                                )}
                              </div>
                            </div>

                            {/* Delete Button */}
                            <button
                              onClick={() => deleteNotification(notification.id)}
                              className="p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded transition-colors opacity-0 hover:opacity-100"
                            >
                              <X className="h-4 w-4 text-text-tertiary" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-surface-200 dark:border-surface-700">
                <Button
                  variant="outline"
                  fullWidth
                  icon={<Settings className="h-4 w-4" />}
                >
                  Notification Settings
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Notification Bell Icon Component with Badge
interface NotificationBellProps {
  onClick: () => void;
  count?: number;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onClick, count = 0 }) => {
  return (
    <button
      onClick={onClick}
      className="relative p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
    >
      <Bell className="h-5 w-5 text-text-secondary" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-status-error text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
};














