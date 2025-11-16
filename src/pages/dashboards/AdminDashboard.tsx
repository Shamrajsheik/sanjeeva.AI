import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Activity, DollarSign, TrendingUp,
  Server, AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();

  // Mock data
  const userGrowthData = [
    { month: 'Jan', users: 1200 },
    { month: 'Feb', users: 1500 },
    { month: 'Mar', users: 1800 },
    { month: 'Apr', users: 2100 },
    { month: 'May', users: 2500 },
    { month: 'Jun', users: 2900 },
  ];

  const revenueData = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 68000 },
    { month: 'Jun', revenue: 72000 },
  ];

  const userTypeData = [
    { name: 'Patients', value: 75, color: '#3b82f6' },
    { name: 'Doctors', value: 20, color: '#10b981' },
    { name: 'Admin', value: 5, color: '#f59e0b' },
  ];

  const systemStats = [
    { label: 'Total Users', value: '2,945', change: '+15%', icon: Users, color: 'text-blue-600' },
    { label: 'Active Sessions', value: '342', change: '+8%', icon: Activity, color: 'text-green-600' },
    { label: 'Monthly Revenue', value: '$72,000', change: '+12%', icon: DollarSign, color: 'text-purple-600' },
    { label: 'System Uptime', value: '99.9%', change: '0%', icon: Server, color: 'text-orange-600' },
  ];

  const recentActivities = [
    { id: 1, type: 'user', message: 'New doctor registration: Dr. Emily Chen', time: '5 minutes ago', icon: Users },
    { id: 2, type: 'payment', message: 'Payment received: $150 from John Doe', time: '15 minutes ago', icon: DollarSign },
    { id: 3, type: 'alert', message: 'Server maintenance scheduled for tonight', time: '1 hour ago', icon: AlertTriangle },
    { id: 4, type: 'success', message: 'Backup completed successfully', time: '2 hours ago', icon: CheckCircle },
  ];

  const systemHealth = [
    { service: 'API Server', status: 'operational', uptime: '99.99%' },
    { service: 'Database', status: 'operational', uptime: '99.95%' },
    { service: 'Video Service', status: 'operational', uptime: '99.90%' },
    { service: 'AI Service', status: 'maintenance', uptime: '98.50%' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            System overview and management controls
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {systemStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
                <span className={`text-sm font-medium ${
                  stat.change.startsWith('+') ? 'text-green-600' : 
                  stat.change === '0%' ? 'text-gray-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-8">
            {/* User Growth Chart */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">User Growth</h2>
                <TrendingUp className="h-5 w-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Revenue Chart */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Monthly Revenue</h2>
                <DollarSign className="h-5 w-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* System Health */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">System Health</h2>
              <div className="space-y-3">
                {systemHealth.map((service, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        service.status === 'operational' ? 'bg-green-500' : 'bg-yellow-500'
                      }`}></div>
                      <span className="font-medium text-gray-900">{service.service}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Uptime: {service.uptime}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        service.status === 'operational' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {service.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* User Distribution */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">User Distribution</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={userTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {userTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  to="/admin/users"
                  className="block w-full text-center bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700"
                >
                  Manage Users
                </Link>
                <Link
                  to="/admin/analytics"
                  className="block w-full text-center bg-white text-primary-600 py-2 px-4 rounded-md border border-primary-600 hover:bg-gray-50"
                >
                  View Analytics
                </Link>
                <Link
                  to="/admin/settings"
                  className="block w-full text-center bg-white text-gray-700 py-2 px-4 rounded-md border border-gray-300 hover:bg-gray-50"
                >
                  System Settings
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
                <Clock className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-3">
                {recentActivities.map(activity => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <activity.icon className={`h-5 w-5 mt-0.5 ${
                      activity.type === 'alert' ? 'text-yellow-500' :
                      activity.type === 'success' ? 'text-green-500' :
                      activity.type === 'payment' ? 'text-purple-500' :
                      'text-blue-500'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};



