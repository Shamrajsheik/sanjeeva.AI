import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Calendar, Video, FileText, 
  TrendingUp, Clock, Activity, AlertCircle 
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();

  // Mock data
  const consultationData = [
    { day: 'Mon', consultations: 12 },
    { day: 'Tue', consultations: 15 },
    { day: 'Wed', consultations: 10 },
    { day: 'Thu', consultations: 18 },
    { day: 'Fri', consultations: 14 },
    { day: 'Sat', consultations: 8 },
    { day: 'Sun', consultations: 5 },
  ];

  const patientFlowData = [
    { time: '9AM', patients: 3 },
    { time: '10AM', patients: 5 },
    { time: '11AM', patients: 4 },
    { time: '12PM', patients: 2 },
    { time: '1PM', patients: 1 },
    { time: '2PM', patients: 4 },
    { time: '3PM', patients: 6 },
    { time: '4PM', patients: 5 },
    { time: '5PM', patients: 3 },
  ];

  const todayAppointments = [
    { id: 1, patient: 'John Doe', time: '10:00 AM', type: 'Follow-up', status: 'confirmed' },
    { id: 2, patient: 'Jane Smith', time: '10:30 AM', type: 'Consultation', status: 'confirmed' },
    { id: 3, patient: 'Bob Johnson', time: '11:00 AM', type: 'Check-up', status: 'pending' },
    { id: 4, patient: 'Alice Brown', time: '2:00 PM', type: 'Video Call', status: 'confirmed' },
  ];

  const recentPatients = [
    { id: 1, name: 'Michael Chen', lastVisit: '2 days ago', condition: 'Hypertension' },
    { id: 2, name: 'Sarah Williams', lastVisit: '3 days ago', condition: 'Diabetes' },
    { id: 3, name: 'David Lee', lastVisit: '1 week ago', condition: 'Asthma' },
  ];

  const stats = [
    { label: 'Total Patients', value: '256', change: '+12%', icon: Users },
    { label: 'Appointments Today', value: '18', change: '+5%', icon: Calendar },
    { label: 'Video Consultations', value: '8', change: '+20%', icon: Video },
    { label: 'Reports Pending', value: '4', change: '-2', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-1">
            You have {todayAppointments.length} appointments scheduled for today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <stat.icon className="h-8 w-8 text-primary-600" />
                <span className={`text-sm font-medium ${
                  stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-8">
            {/* Consultation Trends */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Weekly Consultations</h2>
                <TrendingUp className="h-5 w-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={consultationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="consultations" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Patient Flow */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Today's Patient Flow</h2>
                <Activity className="h-5 w-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={patientFlowData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="patients" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Today's Appointments */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Today's Appointments</h2>
                <Clock className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-3">
                {todayAppointments.map(appointment => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="font-medium text-gray-900">{appointment.patient}</p>
                        <p className="text-sm text-gray-600">{appointment.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{appointment.time}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        appointment.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {appointment.status}
                      </span>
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
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  to="/consultations/new"
                  className="block w-full text-center bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700"
                >
                  Start Video Consultation
                </Link>
                <Link
                  to="/patients/add"
                  className="block w-full text-center bg-white text-primary-600 py-2 px-4 rounded-md border border-primary-600 hover:bg-gray-50"
                >
                  Add New Patient
                </Link>
                <Link
                  to="/medical-imaging"
                  className="block w-full text-center bg-white text-gray-700 py-2 px-4 rounded-md border border-gray-300 hover:bg-gray-50"
                >
                  Review Medical Images
                </Link>
              </div>
            </div>

            {/* Recent Patients */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recent Patients</h2>
                <Users className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-3">
                {recentPatients.map(patient => (
                  <div key={patient.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      <p className="text-sm text-gray-600">{patient.condition}</p>
                    </div>
                    <p className="text-xs text-gray-500">{patient.lastVisit}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/patients"
                className="mt-4 block text-center text-primary-600 hover:text-primary-700 font-medium"
              >
                View all patients →
              </Link>
            </div>

            {/* Urgent Notifications */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-center mb-3">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                <h3 className="font-semibold text-red-900">Urgent Notifications</h3>
              </div>
              <ul className="space-y-2 text-sm text-red-800">
                <li>• Lab results pending for 3 patients</li>
                <li>• Emergency consultation request from ER</li>
                <li>• Prescription renewal required for 2 patients</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};



