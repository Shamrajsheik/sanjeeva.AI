import React, { useState, useEffect } from 'react';
import { User, Star, Clock, DollarSign, MapPin, Phone, Languages, Award, Calendar } from 'lucide-react';
import api from '@/services/api';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AppointmentBooking } from '@/components/AppointmentBooking';

interface Doctor {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  specializations: string[];
  experience_years: number;
  rating: number;
  total_reviews: number;
  consultation_fee: number;
  languages: string[];
  hospital_affiliations: string[];
  qualifications?: any[];
  available_slots?: any[];
}

export const Doctors: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users/?role=doctor');
      if (response.data && response.data.users) {
        setDoctors(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error('Error', 'Failed to load doctors. Please try again.');
      // Fallback to mock data if API fails
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setShowBooking(true);
  };

  const handleViewProfile = (doctor: Doctor) => {
    toast.info('Doctor Profile', `Viewing profile of Dr. ${doctor.first_name} ${doctor.last_name}`);
  };

  // Get unique specializations for filter
  const specializations = ['all', ...new Set(doctors.flatMap(d => d.specializations))];

  // Filter doctors based on search and specialization
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = 
      doctor.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specializations.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
      doctor.hospital_affiliations?.some(h => h.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesSpecialization = 
      selectedSpecialization === 'all' || 
      doctor.specializations.includes(selectedSpecialization);
    
    return matchesSearch && matchesSpecialization;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Doctors</h1>
          <p className="text-gray-600 mb-6">Connect with our experienced healthcare professionals</p>
          
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search doctors by name, specialization, or hospital..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {specializations.map(spec => (
                <option key={spec} value={spec}>
                  {spec === 'all' ? 'All Specializations' : spec}
                </option>
              ))}
            </select>
          </div>

          {/* Results count */}
          <p className="text-sm text-gray-600 mb-4">
            Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        {/* Doctors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No doctors found matching your criteria</p>
            </div>
          ) : (
            filteredDoctors.map(doctor => (
              <Card key={doctor._id} className="hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start mb-4">
                    <img
                      src={`https://ui-avatars.com/api/?name=${doctor.first_name}+${doctor.last_name}&background=3b82f6&color=fff`}
                      alt={`Dr. ${doctor.first_name} ${doctor.last_name}`}
                      className="w-20 h-20 rounded-full mr-4"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900">
                        Dr. {doctor.first_name} {doctor.last_name}
                      </h3>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {doctor.specializations.map((spec, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center mt-2">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="font-medium ml-1">{doctor.rating || 4.5}</span>
                        <span className="text-sm text-gray-500 ml-1">
                          ({doctor.total_reviews || 0} reviews)
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 flex items-center">
                        <Award className="h-4 w-4 mr-1" />
                        Experience:
                      </span>
                      <span className="font-medium">{doctor.experience_years || 5} years</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        Consultation:
                      </span>
                      <span className="font-medium">₹{doctor.consultation_fee || 1500}</span>
                    </div>
                    
                    {doctor.languages && doctor.languages.length > 0 && (
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 flex items-center">
                          <Languages className="h-4 w-4 mr-1" />
                          Languages:
                        </span>
                        <span className="font-medium text-right">
                          {doctor.languages.slice(0, 2).join(', ')}
                          {doctor.languages.length > 2 && ` +${doctor.languages.length - 2}`}
                        </span>
                      </div>
                    )}
                    
                    {doctor.hospital_affiliations && doctor.hospital_affiliations.length > 0 && (
                      <div className="flex items-start justify-between">
                        <span className="text-gray-600 flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          Hospital:
                        </span>
                        <span className="font-medium text-right text-xs">
                          {doctor.hospital_affiliations[0]}
                        </span>
                      </div>
                    )}

                    {doctor.phone && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 flex items-center">
                          <Phone className="h-4 w-4 mr-1" />
                          Contact:
                        </span>
                        <span className="font-medium text-xs">{doctor.phone}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 space-y-2">
                    <Button 
                      onClick={() => handleBookAppointment(doctor)}
                      className="w-full"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Book Appointment
                    </Button>
                    <Button 
                      onClick={() => handleViewProfile(doctor)}
                      variant="outline"
                      className="w-full"
                    >
                      View Full Profile
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Appointment Booking Modal */}
      {showBooking && selectedDoctor && (
        <AppointmentBooking 
          doctorId={selectedDoctor._id}
          doctorName={`Dr. ${selectedDoctor.first_name} ${selectedDoctor.last_name}`}
          onClose={() => {
            setShowBooking(false);
            setSelectedDoctor(null);
          }} 
        />
      )}
    </div>
  );
};