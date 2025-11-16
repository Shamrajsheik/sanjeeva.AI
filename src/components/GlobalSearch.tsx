import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, Clock, TrendingUp, FileText, Users,
  Calendar, Pill, Heart, Brain, ChevronRight,
  ArrowRight, Sparkles, Command
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/contexts/AuthContext';

interface SearchResult {
  id: string;
  type: 'patient' | 'doctor' | 'appointment' | 'record' | 'medication' | 'page';
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  path: string;
  badge?: string;
  avatar?: string;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  // Mock search results
  const mockResults: SearchResult[] = [
    // Pages
    {
      id: '1',
      type: 'page',
      title: 'Dashboard',
      subtitle: 'View your dashboard',
      icon: Heart,
      path: '/dashboard',
    },
    {
      id: '2',
      type: 'page',
      title: 'Appointments',
      subtitle: 'Manage appointments',
      icon: Calendar,
      path: '/appointments',
    },
    {
      id: '3',
      type: 'page',
      title: 'Health Records',
      subtitle: 'View medical records',
      icon: FileText,
      path: '/health-records',
    },
    {
      id: '4',
      type: 'page',
      title: 'Pharmacy',
      subtitle: 'Order medications',
      icon: Pill,
      path: '/pharmacy',
    },
    {
      id: '5',
      type: 'page',
      title: 'AI Diagnosis',
      subtitle: 'Get AI health assistance',
      icon: Brain,
      path: '/ai-diagnosis',
    },
    // Patients (for doctors)
    {
      id: '6',
      type: 'patient',
      title: 'Raj Kumar',
      subtitle: 'Patient • Last visit: 2 days ago',
      icon: Users,
      path: '/patients/1',
      avatar: 'https://ui-avatars.com/api/?name=Raj+Kumar',
    },
    {
      id: '7',
      type: 'patient',
      title: 'Priya Sharma',
      subtitle: 'Patient • Last visit: 1 week ago',
      icon: Users,
      path: '/patients/2',
      avatar: 'https://ui-avatars.com/api/?name=Priya+Sharma',
    },
    // Doctors (for patients)
    {
      id: '8',
      type: 'doctor',
      title: 'Dr. Arun Sharma',
      subtitle: 'Cardiologist • 4.9 rating',
      icon: Users,
      path: '/consultations',
      avatar: 'https://ui-avatars.com/api/?name=Arun+Sharma',
      badge: 'Available',
    },
    // Appointments
    {
      id: '9',
      type: 'appointment',
      title: 'Upcoming: Dr. Michael Ross',
      subtitle: 'Feb 20, 2024 at 2:30 PM',
      icon: Calendar,
      path: '/appointments',
      badge: 'Tomorrow',
    },
    // Records
    {
      id: '10',
      type: 'record',
      title: 'Blood Test Results',
      subtitle: 'Jan 15, 2024',
      icon: FileText,
      path: '/health-records',
    },
    // Medications
    {
      id: '11',
      type: 'medication',
      title: 'Lisinopril',
      subtitle: '10mg - Refill needed',
      icon: Pill,
      path: '/pharmacy',
      badge: 'Low Stock',
    },
  ];

  // Quick actions based on user role
  const quickActions = [
    ...(user?.role === 'patient' ? [
      { label: 'Book Appointment', icon: Calendar, path: '/appointments', key: 'book' },
      { label: 'Order Medicine', icon: Pill, path: '/pharmacy', key: 'order' },
      { label: 'View Records', icon: FileText, path: '/health-records', key: 'records' },
    ] : []),
    ...(user?.role === 'doctor' ? [
      { label: 'View Patients', icon: Users, path: '/patients', key: 'patients' },
      { label: 'Start Consultation', icon: Heart, path: '/consultations', key: 'consult' },
    ] : []),
    ...(user?.role === 'admin' ? [
      { label: 'User Management', icon: Users, path: '/admin/users', key: 'users' },
      { label: 'Analytics', icon: TrendingUp, path: '/admin/analytics', key: 'analytics' },
    ] : []),
  ];

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    // Filter results based on search query
    if (searchQuery.trim()) {
      const filtered = mockResults.filter(result =>
        result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.subtitle?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setResults(filtered);
    } else {
      setResults([]);
    }
    setSelectedIndex(0);
  }, [searchQuery]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    // Add to recent searches
    if (query.trim() && !recentSearches.includes(query)) {
      const updated = [query, ...recentSearches.slice(0, 4)];
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    }
  };

  const handleResultClick = (result: SearchResult) => {
    navigate(result.path);
    onClose();
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleResultClick(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const getTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'patient': return 'text-blue-500 bg-blue-50 dark:bg-blue-500/10';
      case 'doctor': return 'text-green-500 bg-green-50 dark:bg-green-500/10';
      case 'appointment': return 'text-purple-500 bg-purple-50 dark:bg-purple-500/10';
      case 'record': return 'text-orange-500 bg-orange-50 dark:bg-orange-500/10';
      case 'medication': return 'text-red-500 bg-red-50 dark:bg-red-500/10';
      case 'page': return 'text-gray-500 bg-gray-50 dark:bg-gray-500/10';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-500/10';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Search Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 w-full max-w-2xl z-50"
          >
            <div className="bg-surface dark:bg-surface-100 rounded-2xl shadow-2xl overflow-hidden">
              {/* Search Header */}
              <div className="p-4 border-b border-surface-200 dark:border-surface-700">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-tertiary" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search for anything..."
                    className="w-full pl-12 pr-12 py-3 bg-transparent text-lg text-text-primary placeholder-text-tertiary focus:outline-none"
                  />
                  <button
                    onClick={onClose}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 hover:bg-surface-200 dark:hover:bg-surface-300 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-text-secondary" />
                  </button>
                </div>
              </div>

              {/* Search Content */}
              <div className="max-h-[60vh] overflow-y-auto">
                {/* Quick Actions */}
                {!searchQuery && quickActions.length > 0 && (
                  <div className="p-4 border-b border-surface-200 dark:border-surface-700">
                    <p className="text-xs font-medium text-text-tertiary mb-3">QUICK ACTIONS</p>
                    <div className="grid grid-cols-3 gap-2">
                      {quickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.key}
                            onClick={() => {
                              navigate(action.path);
                              onClose();
                            }}
                            className="flex items-center gap-2 p-3 bg-surface-50 dark:bg-surface-200 hover:bg-surface-100 dark:hover:bg-surface-300 rounded-lg transition-colors"
                          >
                            <Icon className="h-4 w-4 text-text-secondary" />
                            <span className="text-sm text-text-primary">{action.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Recent Searches */}
                {!searchQuery && recentSearches.length > 0 && (
                  <div className="p-4 border-b border-surface-200 dark:border-surface-700">
                    <p className="text-xs font-medium text-text-tertiary mb-3">RECENT SEARCHES</p>
                    <div className="space-y-2">
                      {recentSearches.map((search, index) => (
                        <button
                          key={index}
                          onClick={() => handleSearch(search)}
                          className="flex items-center gap-3 w-full p-2 hover:bg-surface-50 dark:hover:bg-surface-200 rounded-lg transition-colors"
                        >
                          <Clock className="h-4 w-4 text-text-tertiary" />
                          <span className="text-sm text-text-secondary">{search}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Search Results */}
                {searchQuery && results.length > 0 && (
                  <div className="p-2">
                    {results.map((result, index) => {
                      const Icon = result.icon;
                      const isSelected = index === selectedIndex;
                      
                      return (
                        <button
                          key={result.id}
                          onClick={() => handleResultClick(result)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                            isSelected 
                              ? 'bg-surface-100 dark:bg-surface-200' 
                              : 'hover:bg-surface-50 dark:hover:bg-surface-200'
                          }`}
                        >
                          {result.avatar ? (
                            <Avatar src={result.avatar} name={result.title} size="sm" />
                          ) : (
                            <div className={`p-2 rounded-lg ${getTypeColor(result.type)}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                          )}
                          <div className="flex-1 text-left">
                            <p className="font-medium text-text-primary">{result.title}</p>
                            {result.subtitle && (
                              <p className="text-sm text-text-secondary">{result.subtitle}</p>
                            )}
                          </div>
                          {result.badge && (
                            <Badge variant="primary" size="sm">
                              {result.badge}
                            </Badge>
                          )}
                          <ChevronRight className="h-4 w-4 text-text-tertiary" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* No Results */}
                {searchQuery && results.length === 0 && (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-surface-100 dark:bg-surface-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="h-8 w-8 text-text-tertiary" />
                    </div>
                    <p className="text-text-primary font-medium mb-2">No results found</p>
                    <p className="text-sm text-text-secondary">
                      Try searching for something else or use different keywords
                    </p>
                  </div>
                )}

                {/* Empty State */}
                {!searchQuery && quickActions.length === 0 && recentSearches.length === 0 && (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-brand/20 to-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="h-8 w-8 text-brand" />
                    </div>
                    <p className="text-text-primary font-medium mb-2">Start typing to search</p>
                    <p className="text-sm text-text-secondary">
                      Search for patients, doctors, appointments, records, and more
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-4 py-3 border-t border-surface-200 dark:border-surface-700 flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-text-tertiary">
                  <span className="flex items-center gap-1">
                    <kbd className="px-2 py-1 bg-surface-100 dark:bg-surface-200 rounded">↑↓</kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-2 py-1 bg-surface-100 dark:bg-surface-200 rounded">Enter</kbd>
                    Select
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-2 py-1 bg-surface-100 dark:bg-surface-200 rounded">Esc</kbd>
                    Close
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-text-tertiary">
                  <Command className="h-3 w-3" />
                  <span>+ K</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};













