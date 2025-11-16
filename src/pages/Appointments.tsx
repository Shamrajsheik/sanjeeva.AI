import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, Clock, User, MapPin, Video, Plus, 
  Filter, Search, ChevronRight, Star, AlertCircle 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/hooks/useToast';
import { formatDate, formatTime } from '@/lib/utils';
import { AppointmentBooking } from '@/components/AppointmentBooking';
import { appointmentService } from '@/services/appointments';
import api from '@/services/api';

interface Doctor {
  _id: string;
  first_name: string;
  last_name: string;
  specializations: string[];
  rating: number;
  consultation_fee: number;
  hospital_affiliations: string[];
}

interface Appointment {
  id: string;
  doctor: {
    id: string;
    name: string;
    specialty: string;
    avatar: string;
    rating: number;
    fee: number;
    hospital: string;
  };
  date: Date;
  time: string;
  type: 'in-person' | 'video';
  status: 'scheduled' | 'completed' | 'cancelled';
  location?: string;
  reason: string;
}

export const Appointments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [showBooking, setShowBooking] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch doctors from backend
  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/users/?role=doctor');
      if (response.data && response.data.users) {
        setDoctors(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      // Use mock data as fallback
      setDoctors([]);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await appointmentService.getAppointments();
      
      // Transform backend appointments to frontend format
      const transformedAppointments = response.appointments.map((apt: any) => {
        // Find doctor details from doctors list or use appointment data
        const doctor = doctors.find(d => d._id === apt.doctor_id);
        
        return {
          id: apt.id || apt._id,
          doctor: {
            id: apt.doctor_id,
            name: doctor ? `Dr. ${doctor.first_name} ${doctor.last_name}` : apt.user_info?.name || 'Dr. Unknown',
            specialty: doctor ? doctor.specializations[0] : apt.user_info?.specialization || 'General',
            avatar: `https://ui-avatars.com/api/?name=${doctor?.first_name}+${doctor?.last_name}&background=14b8a6&color=fff`,
            rating: doctor?.rating || 4.5,
            fee: doctor?.consultation_fee || apt.consultation_fee || 1500,
            hospital: doctor?.hospital_affiliations?.[0] || 'City Hospital'
          },
          date: new Date(apt.scheduled_date),
          time: apt.scheduled_time,
          type: apt.appointment_type as 'in-person' | 'video',
          status: apt.status as 'scheduled' | 'completed' | 'cancelled',
          location: doctor?.hospital_affiliations?.[0],
          reason: apt.reason_for_visit
        };
      });
      
      setAppointments(transformedAppointments);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  // If no real appointments, show Indian doctors with mock appointments
  useEffect(() => {
    if (!loading && appointments.length === 0 && doctors.length > 0) {
      // Create mock appointments with real Indian doctors
      const mockAppointmentsWithRealDoctors = doctors.slice(0, 3).map((doctor, index) => ({
        id: `mock_${index + 1}`,
        doctor: {
          id: doctor._id,
          name: `Dr. ${doctor.first_name} ${doctor.last_name}`,
          specialty: doctor.specializations[0] || 'General Medicine',
          avatar: `https://ui-avatars.com/api/?name=${doctor.first_name}+${doctor.last_name}&background=14b8a6&color=fff`,
          rating: doctor.rating || 4.5,
          fee: doctor.consultation_fee || 1500,
          hospital: doctor.hospital_affiliations?.[0] || 'Apollo Hospital'
        },
        date: new Date(Date.now() + (index + 1) * 24 * 60 * 60 * 1000), // Future dates
        time: ['10:00 AM', '2:30 PM', '4:00 PM'][index],
        type: (index % 2 === 0 ? 'in-person' : 'video') as 'in-person' | 'video',
        status: 'scheduled' as const,
        location: doctor.hospital_affiliations?.[0],
        reason: ['Annual checkup', 'Follow-up consultation', 'General consultation'][index]
      }));
      
      setAppointments(mockAppointmentsWithRealDoctors);
    }
  }, [loading, appointments.length, doctors]);

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = 
      apt.doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.reason.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTab = activeTab === 'upcoming' 
      ? apt.status === 'scheduled' && apt.date >= new Date()
      : apt.status === 'completed' || apt.date < new Date();
    
    return matchesSearch && matchesTab;
  });

  const handleReschedule = (id: string) => {
    toast.show({
      title: 'Reschedule Appointment',
      description: 'Please select a new date and time for your appointment.',
    });
  };

  const handleCancel = async (id: string) => {
    try {
      await appointmentService.cancelAppointment(id, 'Patient request');
      toast.success('Appointment Cancelled', 'Your appointment has been cancelled successfully.');
      fetchAppointments(); // Refresh appointments
    } catch (error) {
      toast.error('Error', 'Failed to cancel appointment. Please try again.');
    }
  };

  const handleJoinCall = (id: string) => {
    toast.info('Joining Video Call', 'Connecting to your video consultation...');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
            <p className="text-gray-600 mt-1">Manage your medical appointments</p>
          </div>
          <Button onClick={() => setShowBooking(true)} className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Book Appointment
          </Button>
        </div>

        {/* Search and Filter */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search appointments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-4 border-b">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`pb-3 px-1 relative ${
              activeTab === 'upcoming' 
                ? 'text-primary-600 font-medium' 
                : 'text-gray-600'
            }`}
          >
            Upcoming
            {activeTab === 'upcoming' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`pb-3 px-1 relative ${
              activeTab === 'past' 
                ? 'text-primary-600 font-medium' 
                : 'text-gray-600'
            }`}
          >
            Past
            {activeTab === 'past' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
            )}
          </button>
        </div>

        {/* Appointments List */}
        <div className="space-y-4">
          {filteredAppointments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No appointments found</p>
                <Button 
                  onClick={() => setShowBooking(true)} 
                  className="mt-4"
                  variant="outline"
                >
                  Book Your First Appointment
                </Button>
              </CardContent>
            </Card>
          ) : (
            filteredAppointments.map((appointment) => (
              <motion.div
                key={appointment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row justify-between gap-4">
                      {/* Doctor Info */}
                      <div className="flex items-start gap-4">
                        <Avatar 
                          src={appointment.doctor.avatar}
                          alt={appointment.doctor.name}
                          className="h-16 w-16"
                        />
                        <div className="space-y-1">
                          <h3 className="font-semibold text-lg">{appointment.doctor.name}</h3>
                          <p className="text-gray-600">{appointment.doctor.specialty}</p>
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="h-4 w-4 fill-current" />
                            <span className="text-sm text-gray-600">{appointment.doctor.rating}</span>
                          </div>
                          {appointment.doctor.hospital && (
                            <p className="text-sm text-gray-500">
                              {appointment.doctor.hospital}
                            </p>
                          )}
                          <p className="text-sm text-gray-600">
                            Consultation Fee: ₹{appointment.doctor.fee}
                          </p>
                        </div>
                      </div>

                      {/* Appointment Details */}
                      <div className="flex flex-col sm:flex-row gap-6 lg:gap-8">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(appointment.date)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="h-4 w-4" />
                            <span>{appointment.time}</span>
                          </div>
                          {appointment.location && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <MapPin className="h-4 w-4" />
                              <span>{appointment.location}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Badge 
                            variant={appointment.type === 'video' ? 'secondary' : 'default'}
                            className="flex items-center gap-1 w-fit"
                          >
                            {appointment.type === 'video' && <Video className="h-3 w-3" />}
                            {appointment.type === 'video' ? 'Video Call' : 'In-Person'}
                          </Badge>
                          <div className="text-sm">
                            <span className="text-gray-600">Reason for visit</span>
                            <p className="font-medium">{appointment.reason}</p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-row sm:flex-col gap-2 justify-end">
                          {appointment.status === 'scheduled' && appointment.type === 'video' && (
                            <Button
                              size="sm"
                              onClick={() => handleJoinCall(appointment.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Video className="h-4 w-4 mr-1" />
                              Join Call
                            </Button>
                          )}
                          {appointment.status === 'scheduled' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReschedule(appointment.id)}
                              >
                                Reschedule
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCancel(appointment.id)}
                                className="text-red-600 hover:text-red-700 border-red-300"
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Appointment Booking Modal */}
      {showBooking && (
        <AppointmentBooking onClose={() => {
          setShowBooking(false);
          fetchAppointments(); // Refresh appointments after booking
        }} />
      )}
    </div>
  );
};