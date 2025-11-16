import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Calendar, FileText, Pill, Activity, 
  Video, Brain, TrendingUp, Clock, AlertTriangle, Phone 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mock data for charts
  const vitalData = [
    { date: 'Mon', heartRate: 72, bloodPressure: 120 },
    { date: 'Tue', heartRate: 75, bloodPressure: 118 },
    { date: 'Wed', heartRate: 71, bloodPressure: 122 },
    { date: 'Thu', heartRate: 73, bloodPressure: 119 },
    { date: 'Fri', heartRate: 74, bloodPressure: 121 },
    { date: 'Sat', heartRate: 70, bloodPressure: 117 },
    { date: 'Sun', heartRate: 72, bloodPressure: 120 },
  ];

  const activityData = [
    { day: 'Mon', steps: 8500 },
    { day: 'Tue', steps: 10200 },
    { day: 'Wed', steps: 7800 },
    { day: 'Thu', steps: 9100 },
    { day: 'Fri', steps: 11000 },
    { day: 'Sat', steps: 6500 },
    { day: 'Sun', steps: 8900 },
  ];

  const quickActions = [
    { icon: Calendar, label: 'Book Appointment', link: '/appointments', color: 'bg-blue-500' },
    { icon: Video, label: 'Video Consultation', link: '/consultations', color: 'bg-green-500' },
    { icon: Brain, label: 'AI Diagnosis', link: '/ai-diagnosis', color: 'bg-purple-500' },
    { icon: Pill, label: 'Order Medicine', link: '/pharmacy', color: 'bg-orange-500' },
  ];

  const upcomingAppointments = [
    { id: 1, doctor: 'Dr. Sarah Smith', specialty: 'Cardiologist', date: '2024-01-15', time: '10:00 AM' },
    { id: 2, doctor: 'Dr. John Davis', specialty: 'General Physician', date: '2024-01-18', time: '2:30 PM' },
  ];

  const medications = [
    { id: 1, name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', remaining: 15 },
    { id: 2, name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', remaining: 8 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section with Emergency Button */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-gray-600 mt-1">
                Here's an overview of your health status and upcoming activities.
              </p>
            </div>
            <Button
              variant="danger"
              size="lg"
              onClick={() => navigate('/emergency')}
              icon={<AlertTriangle className="h-5 w-5" />}
              className="bg-red-600 hover:bg-red-700"
            >
              Emergency
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                <action.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-medium text-gray-900">{action.label}</h3>
            </Link>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Vital Signs Chart */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Vital Signs</h2>
                <Activity className="h-5 w-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={vitalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="heartRate" stroke="#3b82f6" name="Heart Rate" />
                  <Line type="monotone" dataKey="bloodPressure" stroke="#10b981" name="Blood Pressure" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Activity Chart */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Weekly Activity</h2>
                <TrendingUp className="h-5 w-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="steps" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Upcoming Appointments */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h2>
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-4">
                {upcomingAppointments.map(appointment => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{appointment.doctor}</p>
                      <p className="text-sm text-gray-600">{appointment.specialty}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{appointment.date}</p>
                      <p className="text-sm text-gray-600">{appointment.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                to="/appointments"
                className="mt-4 block text-center text-primary-600 hover:text-primary-700 font-medium"
              >
                View all appointments →
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Health Score */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Score</h2>
              <div className="flex items-center justify-center">
                <div className="relative">
                  <svg className="w-32 h-32">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#e5e7eb"
                      strokeWidth="12"
                      fill="none"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#10b981"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56 * 0.85} ${2 * Math.PI * 56}`}
                      strokeLinecap="round"
                      transform="rotate(-90 64 64)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900">85</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-gray-600 mt-4">
                Your health score is <span className="font-semibold text-green-600">Good</span>
              </p>
            </div>

            {/* Current Medications */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Current Medications</h2>
                <Pill className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-3">
                {medications.map(med => (
                  <div key={med.id} className="border-l-4 border-primary-500 pl-4">
                    <p className="font-medium text-gray-900">{med.name}</p>
                    <p className="text-sm text-gray-600">{med.dosage} - {med.frequency}</p>
                    <p className="text-xs text-orange-600 mt-1">
                      {med.remaining} days remaining
                    </p>
                  </div>
                ))}
              </div>
              <Link
                to="/pharmacy"
                className="mt-4 block text-center text-primary-600 hover:text-primary-700 font-medium"
              >
                Refill medications →
              </Link>
            </div>

            {/* Recent Records */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recent Records</h2>
                <FileText className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Blood Test Report</span>
                  <span className="text-xs text-gray-500">Jan 10, 2024</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">X-Ray Results</span>
                  <span className="text-xs text-gray-500">Jan 5, 2024</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Prescription</span>
                  <span className="text-xs text-gray-500">Dec 28, 2023</span>
                </div>
              </div>
              <Link
                to="/health-records"
                className="mt-4 block text-center text-primary-600 hover:text-primary-700 font-medium"
              >
                View all records →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};



