import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Users, IndianRupee, Activity, Calendar,
  Download, Filter, ChevronUp, ChevronDown, Eye,
  Heart, Brain, Pill, Video, Clock, ArrowUp,
  ArrowDown, BarChart3, PieChart, LineChart, Target,
  Award, AlertCircle, CheckCircle, Info
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface MetricCard {
  title: string;
  value: string | number;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: React.ElementType;
  color: string;
}

export const Analytics: React.FC = () => {
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const { toast } = useToast();

  // Mock data for various charts
  const revenueData = [
    { month: 'Jan', revenue: 520000, consultations: 850, patients: 320 },
    { month: 'Feb', revenue: 576000, consultations: 920, patients: 350 },
    { month: 'Mar', revenue: 544000, consultations: 890, patients: 330 },
    { month: 'Apr', revenue: 648000, consultations: 1050, patients: 380 },
    { month: 'May', revenue: 696000, consultations: 1120, patients: 410 },
    { month: 'Jun', revenue: 736000, consultations: 1200, patients: 450 },
  ];

  const departmentData = [
    { name: 'Cardiology', value: 30, patients: 450, revenue: 900000 },
    { name: 'General Medicine', value: 25, patients: 380, revenue: 304000 },
    { name: 'Pediatrics', value: 20, patients: 300, revenue: 450000 },
    { name: 'Orthopedics', value: 15, patients: 225, revenue: 562500 },
    { name: 'Dermatology', value: 10, patients: 150, revenue: 225000 },
  ];

  const appointmentData = [
    { day: 'Mon', scheduled: 45, completed: 42, cancelled: 3 },
    { day: 'Tue', scheduled: 52, completed: 48, cancelled: 4 },
    { day: 'Wed', scheduled: 48, completed: 45, cancelled: 3 },
    { day: 'Thu', scheduled: 58, completed: 54, cancelled: 4 },
    { day: 'Fri', scheduled: 62, completed: 58, cancelled: 4 },
    { day: 'Sat', scheduled: 35, completed: 32, cancelled: 3 },
    { day: 'Sun', scheduled: 20, completed: 18, cancelled: 2 },
  ];

  const patientSatisfactionData = [
    { aspect: 'Wait Time', score: 85 },
    { aspect: 'Doctor Care', score: 92 },
    { aspect: 'Staff Service', score: 88 },
    { aspect: 'Facilities', score: 78 },
    { aspect: 'Overall', score: 86 },
  ];

  const performanceMetrics = [
    { metric: 'Efficiency', A: 85, B: 90, fullMark: 100 },
    { metric: 'Patient Care', A: 92, B: 88, fullMark: 100 },
    { metric: 'Revenue', A: 78, B: 85, fullMark: 100 },
    { metric: 'Growth', A: 88, B: 82, fullMark: 100 },
    { metric: 'Satisfaction', A: 90, B: 86, fullMark: 100 },
  ];

  const metrics: MetricCard[] = [
    {
      title: 'Total Revenue',
      value: '₹35,00,000',
      change: 12.5,
      changeType: 'increase',
      icon: IndianRupee,
      color: 'text-green-600',
    },
    {
      title: 'Total Patients',
      value: '2,450',
      change: 8.3,
      changeType: 'increase',
      icon: Users,
      color: 'text-blue-600',
    },
    {
      title: 'Consultations',
      value: '5,670',
      change: 15.2,
      changeType: 'increase',
      icon: Video,
      color: 'text-purple-600',
    },
    {
      title: 'Avg Wait Time',
      value: '18 min',
      change: 5.1,
      changeType: 'decrease',
      icon: Clock,
      color: 'text-orange-600',
    },
  ];

  const topDoctors = [
    { name: 'Dr. Priya Sharma', specialty: 'Cardiology', patients: 156, rating: 4.9, revenue: 312000 },
    { name: 'Dr. Amit Patel', specialty: 'General Medicine', patients: 142, rating: 4.8, revenue: 113600 },
    { name: 'Dr. Sunita Gupta', specialty: 'Pediatrics', patients: 138, rating: 4.9, revenue: 207000 },
    { name: 'Dr. Vikram Reddy', specialty: 'Orthopedics', patients: 125, rating: 4.7, revenue: 350000 },
  ];

  const COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#ec4899', '#10b981'];

  const handleExportData = () => {
    toast.success('Export Started', 'Analytics data is being exported to CSV');
  };

  const handleGenerateReport = () => {
    toast.info('Report Generation', 'Custom report is being generated...');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Header */}
      <div className="bg-surface dark:bg-surface-100 border-b border-surface-200 dark:border-surface-700 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Analytics Dashboard</h1>
              <p className="text-text-secondary mt-1">Comprehensive platform insights and metrics</p>
            </div>
            <div className="flex gap-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="input"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
              </select>
              <Button variant="outline" icon={<Filter className="h-5 w-5" />}>
                Filters
              </Button>
              <Button variant="outline" icon={<Download className="h-5 w-5" />} onClick={handleExportData}>
                Export
              </Button>
              <Button variant="primary" icon={<BarChart3 className="h-5 w-5" />} onClick={handleGenerateReport}>
                Generate Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Key Metrics */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <motion.div key={index} variants={itemVariants}>
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-surface-100 dark:bg-surface-200 ${metric.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <Badge
                      variant={metric.changeType === 'increase' ? 'success' : 'error'}
                      className="flex items-center gap-1"
                    >
                      {metric.changeType === 'increase' ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )}
                      {metric.change}%
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-bold text-text-primary">{metric.value}</h3>
                  <p className="text-sm text-text-secondary">{metric.title}</p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Trend */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Revenue Trend</h2>
              <TrendingUp className="h-5 w-5 text-text-tertiary" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#14b8a6" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Department Distribution */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Department Distribution</h2>
              <PieChart className="h-5 w-5 text-text-tertiary" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </Card>

          {/* Appointment Analytics */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Weekly Appointments</h2>
              <Calendar className="h-5 w-5 text-text-tertiary" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={appointmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#10b981" />
                <Bar dataKey="cancelled" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Performance Radar */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Performance Metrics</h2>
              <Target className="h-5 w-5 text-text-tertiary" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={performanceMetrics}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar name="Current" dataKey="A" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.6} />
                <Radar name="Target" dataKey="B" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Department Performance Table */}
        <Card className="mb-8">
          <div className="p-6 border-b border-surface-200 dark:border-surface-700">
            <h2 className="text-lg font-semibold text-text-primary">Department Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-50 dark:bg-surface-200 border-b border-surface-200 dark:border-surface-700">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Department</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Patients</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Revenue</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Growth</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Satisfaction</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-text-secondary">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200 dark:divide-surface-700">
                {departmentData.map((dept, index) => (
                  <tr key={index} className="hover:bg-surface-50 dark:hover:bg-surface-200/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-text-primary">{dept.name}</td>
                    <td className="px-6 py-4 text-sm text-text-secondary">{dept.patients}</td>
                    <td className="px-6 py-4 text-sm text-text-secondary">${dept.revenue.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <ArrowUp className="h-4 w-4 text-status-success" />
                        <span className="text-sm text-status-success">+{(Math.random() * 20).toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-surface-200 dark:bg-surface-600 rounded-full h-2">
                          <div
                            className="bg-brand h-2 rounded-full"
                            style={{ width: `${85 + Math.random() * 10}%` }}
                          />
                        </div>
                        <span className="text-sm text-text-secondary">{(85 + Math.random() * 10).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="success" size="sm">Excellent</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performing Doctors */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Top Performing Doctors</h2>
              <Award className="h-5 w-5 text-text-tertiary" />
            </div>
            <div className="space-y-4">
              {topDoctors.map((doctor, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand/20 text-brand rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">{doctor.name}</p>
                      <p className="text-sm text-text-secondary">{doctor.specialty}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-text-primary">${doctor.revenue.toLocaleString()}</p>
                    <p className="text-sm text-text-secondary">{doctor.patients} patients</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Patient Satisfaction */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Patient Satisfaction</h2>
              <Heart className="h-5 w-5 text-text-tertiary" />
            </div>
            <div className="space-y-4">
              {patientSatisfactionData.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-text-primary">{item.aspect}</span>
                    <span className="text-sm text-text-secondary">{item.score}%</span>
                  </div>
                  <div className="w-full bg-surface-200 dark:bg-surface-600 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        item.score >= 90 ? 'bg-status-success' :
                        item.score >= 80 ? 'bg-status-warning' : 'bg-status-error'
                      }`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-4 mt-4 border-t border-surface-200 dark:border-surface-700">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-text-primary">Overall Score</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-brand">86%</span>
                    <Badge variant="success" size="sm">
                      <ChevronUp className="h-3 w-3" />
                      +3%
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <Activity className="h-8 w-8 text-brand mx-auto mb-2" />
            <p className="text-2xl font-bold text-text-primary">98.5%</p>
            <p className="text-sm text-text-secondary">System Uptime</p>
          </Card>
          <Card className="p-4 text-center">
            <Clock className="h-8 w-8 text-status-info mx-auto mb-2" />
            <p className="text-2xl font-bold text-text-primary">1.2s</p>
            <p className="text-sm text-text-secondary">Avg Response Time</p>
          </Card>
          <Card className="p-4 text-center">
            <CheckCircle className="h-8 w-8 text-status-success mx-auto mb-2" />
            <p className="text-2xl font-bold text-text-primary">94%</p>
            <p className="text-sm text-text-secondary">Success Rate</p>
          </Card>
          <Card className="p-4 text-center">
            <AlertCircle className="h-8 w-8 text-status-warning mx-auto mb-2" />
            <p className="text-2xl font-bold text-text-primary">12</p>
            <p className="text-sm text-text-secondary">Active Alerts</p>
          </Card>
        </div>
      </div>
    </div>
  );
};













