import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, User, MapPin, ChevronLeft, ChevronRight,
  Search, Filter, Star, Video, Building, Check, X,
  AlertCircle, CreditCard, FileText, Heart, Brain,
  Stethoscope, Eye, Baby, Activity, Pill, Info,
  Navigation, Building2, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/hooks/useToast';
import { formatDate, formatCurrency } from '@/lib/utils';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@/styles/map.css';
import api from '@/services/api';
import { appointmentService } from '@/services/appointments';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom hospital icon
const hospitalIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="background: #dc2626; border-radius: 50%; padding: 6px;">
      <line x1="12" y1="2" x2="12" y2="22"></line>
      <line x1="2" y1="12" x2="22" y2="12"></line>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  rating: number;
  reviews: number;
  experience: number;
  consultationFee: number;
  availability: string[];
  nextAvailable: Date;
  location: string;
  languages: string[];
  about: string;
  hospital?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

interface Hospital {
  id: string;
  name: string;
  address: string;
  distance: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  specialties: string[];
  emergencyAvailable: boolean;
  rating: number;
  contactNumber: string;
  availableDoctors: number;
}

interface TimeSlot {
  time: string;
  available: boolean;
  period: 'morning' | 'afternoon' | 'evening';
}

interface AppointmentBookingProps {
  isOpen?: boolean;
  onClose: () => void;
  preSelectedDoctor?: Doctor;
  doctorId?: string;
  doctorName?: string;
}

export const AppointmentBooking: React.FC<AppointmentBookingProps> = ({
  isOpen = true,
  onClose,
  preSelectedDoctor,
  doctorId,
  doctorName
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(preSelectedDoctor || null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [appointmentType, setAppointmentType] = useState<'in-person' | 'video'>('in-person');
  const [reason, setReason] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showHospitalMap, setShowHospitalMap] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [nearbyHospitals, setNearbyHospitals] = useState<Hospital[]>([]);
  const [isBooking, setIsBooking] = useState(false);
  const { toast } = useToast();

  const specialties = [
    { id: 'cardiology', name: 'Cardiology', icon: Heart, color: 'text-red-500 bg-red-50 dark:bg-red-500/10' },
    { id: 'neurology', name: 'Neurology', icon: Brain, color: 'text-purple-500 bg-purple-50 dark:bg-purple-500/10' },
    { id: 'general', name: 'General Medicine', icon: Stethoscope, color: 'text-blue-500 bg-blue-50 dark:bg-blue-500/10' },
    { id: 'ophthalmology', name: 'Ophthalmology', icon: Eye, color: 'text-green-500 bg-green-50 dark:bg-green-500/10' },
    { id: 'pediatrics', name: 'Pediatrics', icon: Baby, color: 'text-pink-500 bg-pink-50 dark:bg-pink-500/10' },
    { id: 'orthopedics', name: 'Orthopedics', icon: Activity, color: 'text-orange-500 bg-orange-50 dark:bg-orange-500/10' },
  ];

  // Mock hospital data
  const mockHospitals: Hospital[] = [
    {
      id: '1',
      name: 'Apollo Hospital',
      address: 'Sarita Vihar, Delhi Mathura Road, New Delhi 110076',
      distance: 2.5,
      coordinates: { lat: 28.5355, lng: 77.2893 },
      specialties: ['Emergency', 'Surgery', 'Cardiology', 'Pediatrics', 'Orthopedics'],
      emergencyAvailable: true,
      rating: 4.5,
      contactNumber: '+91-11-29871090',
      availableDoctors: 30,
    },
    {
      id: '2',
      name: 'Fortis Hospital',
      address: 'Sector 44, Opposite HUDA City Centre, Gurgaon 122002',
      distance: 3.2,
      coordinates: { lat: 28.4595, lng: 77.0266 },
      specialties: ['Oncology', 'Neurology', 'Orthopedics', 'Cardiology'],
      emergencyAvailable: true,
      rating: 4.7,
      contactNumber: '+91-124-4962200',
      availableDoctors: 20,
    },
    {
      id: '3',
      name: 'Rainbow Children\'s Hospital',
      address: 'Road No 2, Banjara Hills, Hyderabad 500034',
      distance: 4.1,
      coordinates: { lat: 17.4400, lng: 78.3489 },
      specialties: ['Pediatrics', 'Neonatology', 'Pediatric Surgery', 'Child Psychology'],
      emergencyAvailable: true,
      rating: 4.9,
      contactNumber: '+91-40-44125555',
      availableDoctors: 15,
    },
    {
      id: '4',
      name: 'Max Super Speciality Hospital',
      address: 'Press Enclave Road, Saket, New Delhi 110017',
      distance: 5.8,
      coordinates: { lat: 28.5274, lng: 77.2107 },
      specialties: ['Cardiac Surgery', 'Liver Transplant', 'Oncology', 'Neurology'],
      emergencyAvailable: true,
      rating: 4.6,
      contactNumber: '+91-11-26515050',
      availableDoctors: 25,
    },
    {
      id: '5',
      name: 'Medanta - The Medicity',
      address: 'CH Baktawar Singh Road, Sector 38, Gurgaon 122001',
      distance: 6.5,
      coordinates: { lat: 28.4400, lng: 77.0419 },
      specialties: ['Heart Institute', 'Kidney Institute', 'Liver Institute', 'Cancer Institute'],
      emergencyAvailable: true,
      rating: 4.8,
      contactNumber: '+91-124-4141414',
      availableDoctors: 40,
    },
  ];

  const doctors: Doctor[] = [
    // Cardiologists
    {
      id: '1',
      name: 'Dr. Priya Sharma',
      specialty: 'Cardiologist',
      avatar: 'https://ui-avatars.com/api/?name=Priya+Sharma&background=ef4444&color=fff',
      rating: 4.9,
      reviews: 234,
      experience: 12,
      consultationFee: 2000,
      availability: ['Mon', 'Wed', 'Fri'],
      nextAvailable: new Date(Date.now() + 24 * 60 * 60 * 1000),
      location: 'Apollo Hospital, New Delhi',
      languages: ['English', 'Hindi', 'Punjabi'],
      about: 'Board-certified cardiologist specializing in interventional cardiology, heart failure management, and preventive cardiology. Fellow of the Indian College of Cardiology.',
      hospital: 'Apollo Hospital',
      coordinates: { lat: 28.6139, lng: 77.2090 },
    },
    {
      id: '2',
      name: 'Dr. Rajesh Kumar',
      specialty: 'Cardiologist',
      avatar: 'https://ui-avatars.com/api/?name=Rajesh+Kumar&background=dc2626&color=fff',
      rating: 4.8,
      reviews: 198,
      experience: 18,
      consultationFee: 2500,
      availability: ['Tue', 'Thu', 'Sat'],
      nextAvailable: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'Fortis Hospital, Gurgaon',
      languages: ['English', 'Hindi', 'Tamil'],
      about: 'Expertise in cardiac catheterization, angioplasty, and structural heart disease. Published researcher in cardiovascular medicine.',
      hospital: 'Fortis Hospital',
      coordinates: { lat: 28.4595, lng: 77.0266 },
    },
    
    // General Physicians
    {
      id: '3',
      name: 'Dr. Amit Patel',
      specialty: 'General Physician',
      avatar: 'https://ui-avatars.com/api/?name=Amit+Patel&background=3b82f6&color=fff',
      rating: 4.8,
      reviews: 189,
      experience: 8,
      consultationFee: 800,
      availability: ['Mon', 'Tue', 'Thu', 'Fri'],
      nextAvailable: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'Max Super Speciality Hospital',
      languages: ['English', 'Hindi', 'Gujarati'],
      about: 'Family medicine expert providing comprehensive primary care, preventive health screenings, and chronic disease management.',
      hospital: 'Max Hospital',
      coordinates: { lat: 28.5672, lng: 77.2100 },
    },
    {
      id: '4',
      name: 'Dr. Anita Desai',
      specialty: 'General Physician',
      avatar: 'https://ui-avatars.com/api/?name=Anita+Desai&background=0ea5e9&color=fff',
      rating: 4.7,
      reviews: 156,
      experience: 10,
      consultationFee: 700,
      availability: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
      nextAvailable: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      location: 'AIIMS Hospital, Delhi',
      languages: ['English', 'Hindi', 'Bengali'],
      about: 'Dedicated to providing personalized healthcare with focus on preventive medicine and patient education.',
      hospital: 'AIIMS Hospital',
      coordinates: { lat: 28.5672, lng: 77.2100 },
    },
    
    // Neurologists
    {
      id: '5',
      name: 'Dr. Kavita Singh',
      specialty: 'Neurologist',
      avatar: 'https://ui-avatars.com/api/?name=Kavita+Singh&background=a855f7&color=fff',
      rating: 4.9,
      reviews: 156,
      experience: 15,
      consultationFee: 3000,
      availability: ['Tue', 'Thu', 'Sat'],
      nextAvailable: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      location: 'Medanta Hospital, Gurgaon',
      languages: ['English', 'Hindi', 'Marathi'],
      about: 'Specialized in epilepsy, movement disorders, and neurodegenerative diseases. Director of the Epilepsy Center.',
      hospital: 'Medanta Hospital',
      coordinates: { lat: 28.4390, lng: 77.0410 },
    },
    {
      id: '6',
      name: 'Dr. Vikram Reddy',
      specialty: 'Neurologist',
      avatar: 'https://ui-avatars.com/api/?name=Vikram+Reddy&background=8b5cf6&color=fff',
      rating: 4.8,
      reviews: 142,
      experience: 12,
      consultationFee: 2800,
      availability: ['Mon', 'Wed', 'Fri'],
      nextAvailable: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'BLK Super Speciality Hospital',
      languages: ['English', 'Hindi', 'Telugu'],
      about: 'Expert in stroke prevention, migraine management, and cognitive disorders. Clinical researcher in Alzheimer\'s disease.',
      hospital: 'BLK Hospital',
      coordinates: { lat: 28.6431, lng: 77.1799 },
    },
    
    // Ophthalmologists
    {
      id: '7',
      name: 'Dr. Meera Nair',
      specialty: 'Ophthalmologist',
      avatar: 'https://ui-avatars.com/api/?name=Meera+Nair&background=10b981&color=fff',
      rating: 4.9,
      reviews: 203,
      experience: 14,
      consultationFee: 2200,
      availability: ['Mon', 'Tue', 'Thu', 'Fri'],
      nextAvailable: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      location: 'Sankara Nethralaya, Chennai',
      languages: ['English', 'Hindi', 'Tamil'],
      about: 'Specializing in cataract surgery, LASIK, and treatment of glaucoma and macular degeneration.',
      hospital: 'Sankara Nethralaya',
      coordinates: { lat: 13.0827, lng: 80.2707 },
    },
    {
      id: '8',
      name: 'Dr. Arjun Mehta',
      specialty: 'Ophthalmologist',
      avatar: 'https://ui-avatars.com/api/?name=Arjun+Mehta&background=059669&color=fff',
      rating: 4.7,
      reviews: 167,
      experience: 9,
      consultationFee: 1800,
      availability: ['Wed', 'Thu', 'Fri', 'Sat'],
      nextAvailable: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'LV Prasad Eye Institute',
      languages: ['English', 'Hindi', 'Marathi'],
      about: 'Expert in pediatric ophthalmology, corneal diseases, and refractive surgery.',
      hospital: 'LV Prasad Eye Institute',
      coordinates: { lat: 17.3850, lng: 78.4867 },
    },
    
    // Pediatricians
    {
      id: '9',
      name: 'Dr. Sunita Gupta',
      specialty: 'Pediatrician',
      avatar: 'https://ui-avatars.com/api/?name=Sunita+Gupta&background=ec4899&color=fff',
      rating: 4.9,
      reviews: 278,
      experience: 11,
      consultationFee: 1500,
      availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      nextAvailable: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      location: 'Rainbow Children\'s Hospital',
      languages: ['English', 'Hindi', 'Punjabi'],
      about: 'Board-certified pediatrician with expertise in developmental pediatrics, childhood nutrition, and preventive care.',
      hospital: 'Rainbow Children\'s Hospital',
      coordinates: { lat: 17.4400, lng: 78.3489 },
    },
    {
      id: '10',
      name: 'Dr. James Thompson',
      specialty: 'Pediatrician',
      avatar: 'https://ui-avatars.com/api/?name=James+Thompson&background=f43f5e&color=fff',
      rating: 4.8,
      reviews: 195,
      experience: 16,
      consultationFee: 130,
      availability: ['Mon', 'Wed', 'Fri', 'Sat'],
      nextAvailable: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      location: 'Children\'s Medical Plaza',
      languages: ['English'],
      about: 'Specializing in adolescent medicine, ADHD management, and childhood allergies and asthma.',
      hospital: 'Children\'s Medical Plaza',
      coordinates: { lat: 40.7489, lng: -73.9680 },
    },
    
    // Orthopedic Surgeons
    {
      id: '11',
      name: 'Dr. Christopher Lee',
      specialty: 'Orthopedic Surgeon',
      avatar: 'https://ui-avatars.com/api/?name=Christopher+Lee&background=f97316&color=fff',
      rating: 4.8,
      reviews: 164,
      experience: 13,
      consultationFee: 180,
      availability: ['Tue', 'Thu', 'Fri'],
      nextAvailable: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      location: 'Downtown Clinic',
      languages: ['English', 'Mandarin'],
      about: 'Fellowship-trained in sports medicine and arthroscopic surgery. Team physician for local sports teams.',
      hospital: 'Downtown Clinic',
      coordinates: { lat: 40.7614, lng: -73.9776 },
    },
    {
      id: '12',
      name: 'Dr. Patricia Brown',
      specialty: 'Orthopedic Surgeon',
      avatar: 'https://ui-avatars.com/api/?name=Patricia+Brown&background=ea580c&color=fff',
      rating: 4.9,
      reviews: 189,
      experience: 20,
      consultationFee: 200,
      availability: ['Mon', 'Wed', 'Thu'],
      nextAvailable: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      location: 'St. Mary\'s Hospital',
      languages: ['English', 'German'],
      about: 'Specializing in joint replacement, spine surgery, and treatment of complex fractures.',
      hospital: 'St. Mary\'s Hospital',
      coordinates: { lat: 40.7680, lng: -73.9818 },
    },
    
    // Dermatologists
    {
      id: '13',
      name: 'Dr. Rachel Green',
      specialty: 'Dermatologist',
      avatar: 'https://ui-avatars.com/api/?name=Rachel+Green&background=84cc16&color=fff',
      rating: 4.7,
      reviews: 145,
      experience: 7,
      consultationFee: 140,
      availability: ['Mon', 'Tue', 'Wed', 'Fri'],
      nextAvailable: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'City Medical Center',
      languages: ['English', 'Hebrew'],
      about: 'Expert in medical and cosmetic dermatology, skin cancer screening, and treatment of acne and eczema.',
      hospital: 'City Medical Center',
      coordinates: { lat: 40.7589, lng: -73.9851 },
    },
    
    // Psychiatrists
    {
      id: '14',
      name: 'Dr. William Foster',
      specialty: 'Psychiatrist',
      avatar: 'https://ui-avatars.com/api/?name=William+Foster&background=6366f1&color=fff',
      rating: 4.8,
      reviews: 112,
      experience: 15,
      consultationFee: 170,
      availability: ['Mon', 'Wed', 'Thu', 'Fri'],
      nextAvailable: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'Neuro Care Center',
      languages: ['English', 'Russian'],
      about: 'Specializing in mood disorders, anxiety, PTSD, and addiction psychiatry. Certified in cognitive behavioral therapy.',
      hospital: 'Neuro Care Center',
      coordinates: { lat: 40.7549, lng: -73.9840 },
    },
    
    // Gastroenterologists
    {
      id: '15',
      name: 'Dr. Sophia Patel',
      specialty: 'Gastroenterologist',
      avatar: 'https://ui-avatars.com/api/?name=Sophia+Patel&background=0891b2&color=fff',
      rating: 4.9,
      reviews: 176,
      experience: 10,
      consultationFee: 165,
      availability: ['Tue', 'Wed', 'Thu', 'Sat'],
      nextAvailable: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      location: 'St. Mary\'s Hospital',
      languages: ['English', 'Hindi', 'Gujarati'],
      about: 'Expert in inflammatory bowel disease, liver disorders, and advanced endoscopic procedures.',
      hospital: 'St. Mary\'s Hospital',
      coordinates: { lat: 40.7680, lng: -73.9818 },
    },
  ];

  const timeSlots: TimeSlot[] = [
    // Morning slots
    { time: '09:00 AM', available: true, period: 'morning' },
    { time: '09:30 AM', available: false, period: 'morning' },
    { time: '10:00 AM', available: true, period: 'morning' },
    { time: '10:30 AM', available: true, period: 'morning' },
    { time: '11:00 AM', available: false, period: 'morning' },
    { time: '11:30 AM', available: true, period: 'morning' },
    // Afternoon slots
    { time: '02:00 PM', available: true, period: 'afternoon' },
    { time: '02:30 PM', available: true, period: 'afternoon' },
    { time: '03:00 PM', available: false, period: 'afternoon' },
    { time: '03:30 PM', available: true, period: 'afternoon' },
    { time: '04:00 PM', available: true, period: 'afternoon' },
    { time: '04:30 PM', available: false, period: 'afternoon' },
    // Evening slots
    { time: '05:00 PM', available: true, period: 'evening' },
    { time: '05:30 PM', available: true, period: 'evening' },
    { time: '06:00 PM', available: false, period: 'evening' },
    { time: '06:30 PM', available: true, period: 'evening' },
  ];

  const generateCalendarDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const calendarDays = generateCalendarDays();

  const filteredDoctors = doctors.filter(doctor =>
    (!selectedSpecialty || doctor.specialty.toLowerCase().includes(selectedSpecialty.toLowerCase())) &&
    (doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
     doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Get user location when appointment type changes to in-person
  useEffect(() => {
    if (appointmentType === 'in-person' && !userLocation) {
      getUserLocation();
    }
  }, [appointmentType]);

  // Fetch hospitals from backend
  const fetchHospitals = async () => {
    try {
      const response = await api.get('/hospitals/');
      if (response.data && response.data.hospitals) {
        // Transform backend hospitals to match our Hospital interface
        const transformedHospitals = response.data.hospitals.map((h: any, index: number) => ({
          id: h._id || h.id || `hospital_${index + 1}`,
          name: h.name,
          address: h.address,
          distance: h.distance || (index + 1) * 1.5, // Calculate based on index if not provided
          coordinates: h.coordinates || { lat: 28.5355 + (index * 0.01), lng: 77.2893 + (index * 0.01) },
          specialties: h.specialties || h.specializations || [],
          emergencyAvailable: h.emergency_available !== false,
          rating: h.rating || 4.5,
          contactNumber: h.phone || h.contact_number || '+91-11-1234567',
          availableDoctors: h.available_doctors || h.total_doctors || 20,
        }));
        setNearbyHospitals(transformedHospitals);
      } else {
        // Fallback to mock hospitals if API fails
        setNearbyHospitals(mockHospitals);
      }
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      // Use mock hospitals as fallback
      setNearbyHospitals(mockHospitals);
    }
  };

  // Load nearby hospitals when component mounts
  useEffect(() => {
    fetchHospitals();
  }, []);

  const getUserLocation = () => {
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(location);
          setLoadingLocation(false);
          // Sort hospitals by distance (use already fetched hospitals)
          const sortedHospitals = [...nearbyHospitals].sort((a, b) => a.distance - b.distance);
          setNearbyHospitals(sortedHospitals);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLoadingLocation(false);
          toast.error('Location Error', 'Could not get your location. Using default location.');
          // Use default location (New Delhi, India)
          setUserLocation({ lat: 28.6139, lng: 77.2090 });
        }
      );
    } else {
      setLoadingLocation(false);
      toast.error('Location Not Supported', 'Geolocation is not supported by your browser.');
      // Use default location (New Delhi, India)
      setUserLocation({ lat: 28.6139, lng: 77.2090 });
    }
  };

  const handleAppointmentTypeChange = (type: 'in-person' | 'video') => {
    setAppointmentType(type);
    if (type === 'in-person') {
      setShowHospitalMap(true);
    }
  };

  const handleHospitalSelect = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    // Find doctors at this hospital
    const hospitalDoctors = doctors.filter(doc => doc.hospital === hospital.name);
    if (hospitalDoctors.length > 0 && !selectedDoctor) {
      // Optionally pre-select first available doctor
      setSelectedDoctor(hospitalDoctors[0]);
    }
    setShowHospitalMap(false);
    toast.success('Hospital Selected', `Selected ${hospital.name} for your appointment`);
  };

  const openInMaps = (hospital: Hospital) => {
    const url = `https://www.openstreetmap.org/directions?from=${userLocation?.lat},${userLocation?.lng}&to=${hospital.coordinates.lat},${hospital.coordinates.lng}`;
    window.open(url, '_blank');
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !appointmentType) {
      toast.error('Type Required', 'Please select appointment type');
      return;
    }
    if (currentStep === 1 && appointmentType === 'in-person' && !selectedHospital) {
      toast.error('Hospital Required', 'Please select a hospital location');
      return;
    }
    if (currentStep === 2 && !selectedSpecialty && !selectedDoctor) {
      toast.error('Selection Required', 'Please select a specialty or doctor');
      return;
    }
    if (currentStep === 3 && !selectedDoctor) {
      toast.error('Doctor Required', 'Please select a doctor');
      return;
    }
    if (currentStep === 4 && (!selectedDate || !selectedTime)) {
      toast.error('Date & Time Required', 'Please select date and time');
      return;
    }
    if (currentStep === 5 && !reason) {
      toast.error('Reason Required', 'Please provide reason for visit');
      return;
    }
    
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleConfirmBooking = async () => {
    try {
      // Validate required fields
      if (!selectedDoctor || !selectedDate || !selectedTime || !reason) {
        toast.error('Missing Information', 'Please complete all required fields');
        return;
      }

      // Set loading state
      setIsBooking(true);
      toast.info('Booking...', 'Please wait while we confirm your appointment');

      // Prepare appointment data
      const appointmentData = {
        doctor_id: selectedDoctor._id || selectedDoctor.id,
        appointment_type: appointmentType,
        scheduled_date: selectedDate.toISOString(),
        scheduled_time: selectedTime,
        reason_for_visit: reason,
        symptoms: symptoms || '',
        hospital_id: selectedHospital?.id || null,
        duration_minutes: 30
      };

      console.log('Booking appointment with data:', appointmentData);

      // Call API to create appointment
      const response = await appointmentService.createAppointment(appointmentData);
      
      console.log('Appointment created successfully:', response);

      // Show success message
      toast.success('Appointment Booked!', `Your appointment with Dr. ${selectedDoctor.name} on ${selectedDate.toLocaleDateString()} at ${selectedTime} has been confirmed.`);
      
      // Close modal and reset form
      onClose();
      
      // Reset form state
      setCurrentStep(1);
      setSelectedSpecialty('');
      setSelectedDoctor(null);
      setSelectedDate(null);
      setSelectedTime('');
      setAppointmentType('in-person');
      setReason('');
      setSymptoms('');
      setSelectedHospital(null);
      
    } catch (error: any) {
      console.error('Error booking appointment:', error);
      
      // Show specific error message if available
      const errorMessage = error?.response?.data?.detail || 
                          error?.message || 
                          'Could not book appointment. Please try again.';
      
      toast.error('Booking Failed', errorMessage);
    } finally {
      // Reset loading state
      setIsBooking(false);
    }
  };

  const steps = [
    { number: 1, title: 'Type', icon: Building },
    { number: 2, title: 'Specialty', icon: Stethoscope },
    { number: 3, title: 'Doctor', icon: User },
    { number: 4, title: 'Date & Time', icon: Calendar },
    { number: 5, title: 'Details', icon: FileText },
    { number: 6, title: 'Confirm', icon: Check },
  ];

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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Modal Container - Centered using flexbox */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Booking Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl h-[85vh] max-h-[800px] bg-surface dark:bg-surface-100 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
            {/* Header */}
            <div className="p-6 border-b border-surface-200 dark:border-surface-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-text-primary">Book Appointment</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-text-secondary" />
                </button>
              </div>

              {/* Progress Steps */}
              <div className="flex items-center justify-between">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.number} className="flex items-center">
                      <div className="flex items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                            currentStep >= step.number
                              ? 'bg-brand text-brand-contrast'
                              : 'bg-surface-200 dark:bg-surface-300 text-text-tertiary'
                          }`}
                        >
                          {currentStep > step.number ? (
                            <Check className="h-5 w-5" />
                          ) : (
                            <Icon className="h-5 w-5" />
                          )}
                        </div>
                        <span
                          className={`ml-2 text-sm font-medium hidden sm:inline ${
                            currentStep >= step.number ? 'text-text-primary' : 'text-text-tertiary'
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>
                      {index < steps.length - 1 && (
                        <div
                          className={`w-8 sm:w-16 h-0.5 mx-2 transition-colors ${
                            currentStep > step.number
                              ? 'bg-brand'
                              : 'bg-surface-300 dark:bg-surface-600'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Step 1: Select Appointment Type */}
              {currentStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="text-lg font-semibold text-text-primary mb-6">
                    How would you like to meet?
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <button
                      onClick={() => handleAppointmentTypeChange('in-person')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        appointmentType === 'in-person'
                          ? 'border-brand bg-brand/5 shadow-lg'
                          : 'border-surface-200 dark:border-surface-700 hover:border-brand/50'
                      }`}
                    >
                      <Building className="h-12 w-12 text-brand mb-4 mx-auto" />
                      <h4 className="text-lg font-semibold text-text-primary mb-2">In-Person Visit</h4>
                      <p className="text-sm text-text-secondary mb-4">
                        Visit the doctor at a hospital or clinic near you
                      </p>
                      <div className="space-y-2 text-left">
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Check className="h-4 w-4 text-status-success" />
                          <span>Physical examination</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Check className="h-4 w-4 text-status-success" />
                          <span>Lab tests & procedures</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Check className="h-4 w-4 text-status-success" />
                          <span>Immediate care</span>
                        </div>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => handleAppointmentTypeChange('video')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        appointmentType === 'video'
                          ? 'border-brand bg-brand/5 shadow-lg'
                          : 'border-surface-200 dark:border-surface-700 hover:border-brand/50'
                      }`}
                    >
                      <Video className="h-12 w-12 text-brand mb-4 mx-auto" />
                      <h4 className="text-lg font-semibold text-text-primary mb-2">Video Consultation</h4>
                      <p className="text-sm text-text-secondary mb-4">
                        Connect with your doctor from the comfort of home
                      </p>
                      <div className="space-y-2 text-left">
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Check className="h-4 w-4 text-status-success" />
                          <span>No travel required</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Check className="h-4 w-4 text-status-success" />
                          <span>Flexible scheduling</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Check className="h-4 w-4 text-status-success" />
                          <span>Prescription available</span>
                        </div>
                      </div>
                    </button>
                  </div>

                  {selectedHospital && appointmentType === 'in-person' && (
                    <div className="mt-6 p-4 bg-brand/5 rounded-lg border border-brand/20">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Building2 className="h-5 w-5 text-brand" />
                            <span className="font-semibold text-text-primary">
                              {selectedHospital.name}
                            </span>
                          </div>
                          <p className="text-sm text-text-secondary">{selectedHospital.address}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                            <span>📍 {selectedHospital.distance} km away</span>
                            <span>⭐ {selectedHospital.rating} rating</span>
                            <span>👥 {selectedHospital.availableDoctors} doctors</span>
                          </div>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowHospitalMap(true)}
                        >
                          Change
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 p-4 bg-surface-50 dark:bg-surface-200 rounded-lg">
                    <p className="text-sm text-text-secondary flex items-start gap-2">
                      <Info className="h-4 w-4 mt-0.5" />
                      {appointmentType === 'in-person' 
                        ? 'You can change your hospital selection at any time by clicking the "Change" button.'
                        : 'Choose the consultation type that best suits your needs. You can always change this later.'}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Select Specialty */}
              {currentStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="text-lg font-semibold text-text-primary mb-4">
                    Select a Specialty
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {specialties.map((specialty) => {
                      const Icon = specialty.icon;
                      return (
                        <button
                          key={specialty.id}
                          onClick={() => {
                            setSelectedSpecialty(specialty.id);
                            setSelectedDoctor(null);
                          }}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            selectedSpecialty === specialty.id
                              ? 'border-brand bg-brand/5'
                              : 'border-surface-200 dark:border-surface-700 hover:border-brand/50'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-lg ${specialty.color} flex items-center justify-center mx-auto mb-3`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <p className="font-medium text-text-primary">{specialty.name}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 p-4 bg-surface-50 dark:bg-surface-200 rounded-lg">
                    <p className="text-sm text-text-secondary flex items-start gap-2">
                      <Info className="h-4 w-4 mt-0.5" />
                      Can't find your specialty? Try searching for a specific doctor or condition in the next step.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Select Doctor */}
              {currentStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="text-lg font-semibold text-text-primary mb-4">
                    Choose a Doctor
                  </h3>

                  {/* Search Bar */}
                  <div className="relative mb-4">
                    <input
                      type="text"
                      placeholder="Search doctors by name or specialty..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="input pl-10"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
                  </div>

                  {/* Doctor List */}
                  <div className="space-y-4">
                    {filteredDoctors.map((doctor) => (
                      <Card
                        key={doctor.id}
                        className={`p-4 cursor-pointer transition-all ${
                          selectedDoctor?.id === doctor.id
                            ? 'ring-2 ring-brand bg-brand/5'
                            : 'hover:shadow-md'
                        }`}
                        onClick={() => setSelectedDoctor(doctor)}
                      >
                        <div className="flex items-start gap-4">
                          <Avatar
                            src={doctor.avatar}
                            name={doctor.name}
                            size="lg"
                          />
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-semibold text-text-primary">{doctor.name}</h4>
                                <p className="text-sm text-text-secondary">{doctor.specialty}</p>
                                <div className="flex items-center gap-4 mt-2 text-sm">
                                  <div className="flex items-center gap-1">
                                    <Star className="h-4 w-4 fill-status-warning text-status-warning" />
                                    <span>{doctor.rating}</span>
                                    <span className="text-text-tertiary">({doctor.reviews})</span>
                                  </div>
                                  <span className="text-text-secondary">
                                    {doctor.experience} years exp
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-text-primary">
                                  {formatCurrency(doctor.consultationFee)}
                                </p>
                                <p className="text-xs text-text-secondary">per visit</p>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center gap-4 text-sm text-text-secondary">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>{doctor.location}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>Next: {formatDate(doctor.nextAvailable)}</span>
                              </div>
                            </div>
                            <p className="mt-2 text-sm text-text-secondary">{doctor.about}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Select Date & Time */}
              {currentStep === 4 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="text-lg font-semibold text-text-primary mb-4">
                    Select Date & Time
                  </h3>

                  {/* Show selected appointment type */}
                  {appointmentType && (
                    <div className="mb-4 p-3 bg-surface-50 dark:bg-surface-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        {appointmentType === 'in-person' ? (
                          <>
                            <Building className="h-4 w-4 text-brand" />
                            <span className="text-sm font-medium text-text-primary">In-Person Visit</span>
                            {selectedHospital && (
                              <span className="text-sm text-text-secondary">at {selectedHospital.name}</span>
                            )}
                          </>
                        ) : (
                          <>
                            <Video className="h-4 w-4 text-brand" />
                            <span className="text-sm font-medium text-text-primary">Video Consultation</span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Calendar */}
                  <div className="mb-6">
                    <p className="text-sm font-medium text-text-primary mb-3">Select Date</p>
                    <div className="grid grid-cols-7 gap-2">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div key={day} className="text-center text-xs font-medium text-text-tertiary py-2">
                          {day}
                        </div>
                      ))}
                      {calendarDays.map((date) => {
                        const isToday = date.toDateString() === new Date().toDateString();
                        const isSelected = selectedDate?.toDateString() === date.toDateString();
                        const isPast = date < new Date();
                        
                        return (
                          <button
                            key={date.toISOString()}
                            onClick={() => !isPast && setSelectedDate(date)}
                            disabled={isPast}
                            className={`p-2 rounded-lg text-sm transition-all ${
                              isSelected
                                ? 'bg-brand text-brand-contrast'
                                : isToday
                                ? 'bg-brand/10 text-brand font-semibold'
                                : isPast
                                ? 'text-text-tertiary cursor-not-allowed'
                                : 'hover:bg-surface-100 dark:hover:bg-surface-200 text-text-primary'
                            }`}
                          >
                            {date.getDate()}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Slots */}
                  {selectedDate && (
                    <div>
                      <p className="text-sm font-medium text-text-primary mb-3">Select Time</p>
                      
                      {/* Morning Slots */}
                      <div className="mb-4">
                        <p className="text-xs text-text-tertiary mb-2">Morning</p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {timeSlots
                            .filter((slot) => slot.period === 'morning')
                            .map((slot) => (
                              <button
                                key={slot.time}
                                onClick={() => slot.available && setSelectedTime(slot.time)}
                                disabled={!slot.available}
                                className={`p-2 rounded-lg text-sm transition-all ${
                                  selectedTime === slot.time
                                    ? 'bg-brand text-brand-contrast'
                                    : slot.available
                                    ? 'bg-surface-100 dark:bg-surface-200 hover:bg-surface-200 dark:hover:bg-surface-300'
                                    : 'bg-surface-100 dark:bg-surface-200 text-text-tertiary cursor-not-allowed line-through'
                                }`}
                              >
                                {slot.time}
                              </button>
                            ))}
                        </div>
                      </div>

                      {/* Afternoon Slots */}
                      <div className="mb-4">
                        <p className="text-xs text-text-tertiary mb-2">Afternoon</p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {timeSlots
                            .filter((slot) => slot.period === 'afternoon')
                            .map((slot) => (
                              <button
                                key={slot.time}
                                onClick={() => slot.available && setSelectedTime(slot.time)}
                                disabled={!slot.available}
                                className={`p-2 rounded-lg text-sm transition-all ${
                                  selectedTime === slot.time
                                    ? 'bg-brand text-brand-contrast'
                                    : slot.available
                                    ? 'bg-surface-100 dark:bg-surface-200 hover:bg-surface-200 dark:hover:bg-surface-300'
                                    : 'bg-surface-100 dark:bg-surface-200 text-text-tertiary cursor-not-allowed line-through'
                                }`}
                              >
                                {slot.time}
                              </button>
                            ))}
                        </div>
                      </div>

                      {/* Evening Slots */}
                      <div>
                        <p className="text-xs text-text-tertiary mb-2">Evening</p>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {timeSlots
                            .filter((slot) => slot.period === 'evening')
                            .map((slot) => (
                              <button
                                key={slot.time}
                                onClick={() => slot.available && setSelectedTime(slot.time)}
                                disabled={!slot.available}
                                className={`p-2 rounded-lg text-sm transition-all ${
                                  selectedTime === slot.time
                                    ? 'bg-brand text-brand-contrast'
                                    : slot.available
                                    ? 'bg-surface-100 dark:bg-surface-200 hover:bg-surface-200 dark:hover:bg-surface-300'
                                    : 'bg-surface-100 dark:bg-surface-200 text-text-tertiary cursor-not-allowed line-through'
                                }`}
                              >
                                {slot.time}
                              </button>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 5: Appointment Details */}
              {currentStep === 5 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="text-lg font-semibold text-text-primary mb-4">
                    Appointment Details
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Reason for Visit *
                      </label>
                      <input
                        type="text"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g., Regular checkup, Follow-up visit, New symptoms"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Symptoms or Concerns (Optional)
                      </label>
                      <textarea
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder="Describe any symptoms or health concerns you'd like to discuss..."
                        rows={4}
                        className="input"
                      />
                    </div>

                    <div className="p-4 bg-surface-50 dark:bg-surface-200 rounded-lg">
                      <h4 className="font-medium text-text-primary mb-2">Insurance Information</h4>
                      <p className="text-sm text-text-secondary mb-3">
                        Your insurance information will be verified before the appointment
                      </p>
                      <Button variant="outline" size="sm" icon={<CreditCard className="h-4 w-4" />}>
                        Add Insurance Details
                      </Button>
                    </div>

                    <div className="p-4 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-amber-900 dark:text-amber-300">
                            Cancellation Policy
                          </p>
                          <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                            Please cancel at least 24 hours before your appointment to avoid charges.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 6: Confirmation */}
              {currentStep === 6 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="text-lg font-semibold text-text-primary mb-4">
                    Confirm Your Appointment
                  </h3>

                  <Card className="p-6 mb-6">
                    <h4 className="font-semibold text-text-primary mb-4">Appointment Summary</h4>
                    
                    {selectedDoctor && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={selectedDoctor.avatar}
                            name={selectedDoctor.name}
                            size="md"
                          />
                          <div>
                            <p className="font-medium text-text-primary">{selectedDoctor.name}</p>
                            <p className="text-sm text-text-secondary">{selectedDoctor.specialty}</p>
                          </div>
                        </div>

                        <div className="space-y-2 pt-3 border-t border-surface-200 dark:border-surface-700">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-text-secondary">Date</span>
                            <span className="text-sm font-medium text-text-primary">
                              {selectedDate && formatDate(selectedDate)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-text-secondary">Time</span>
                            <span className="text-sm font-medium text-text-primary">{selectedTime}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-text-secondary">Type</span>
                            <Badge variant="primary" size="sm">
                              {appointmentType === 'video' ? 'Video Call' : 'In-Person'}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-text-secondary">Location</span>
                            <span className="text-sm font-medium text-text-primary">
                              {appointmentType === 'video' ? 'Online' : selectedDoctor.location}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-text-secondary">Reason</span>
                            <span className="text-sm font-medium text-text-primary">{reason}</span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-surface-200 dark:border-surface-700">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-text-primary">Consultation Fee</span>
                            <span className="text-xl font-bold text-text-primary">
                              {formatCurrency(selectedDoctor.consultationFee)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </Card>

                  <div className="space-y-3">
                    <label className="flex items-start gap-2">
                      <input type="checkbox" className="mt-1 rounded border-surface-300" />
                      <span className="text-sm text-text-secondary">
                        I agree to the terms and conditions and cancellation policy
                      </span>
                    </label>
                    <label className="flex items-start gap-2">
                      <input type="checkbox" className="mt-1 rounded border-surface-300" />
                      <span className="text-sm text-text-secondary">
                        Send me appointment reminders via SMS and email
                      </span>
                    </label>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-surface-200 dark:border-surface-700">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={currentStep === 1 ? onClose : handlePreviousStep}
                  icon={<ChevronLeft className="h-5 w-5" />}
                >
                  {currentStep === 1 ? 'Cancel' : 'Back'}
                </Button>
                
                {currentStep < 6 ? (
                  <Button
                    variant="primary"
                    onClick={handleNextStep}
                    iconPosition="right"
                    icon={<ChevronRight className="h-5 w-5" />}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={handleConfirmBooking}
                    disabled={isBooking}
                    icon={isBooking ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                  >
                    {isBooking ? 'Booking...' : 'Confirm Booking'}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
          </div>

          {/* Hospital Map Modal */}
          <AnimatePresence>
            {showHospitalMap && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
                  onClick={() => setShowHospitalMap(false)}
                />
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="fixed inset-4 md:inset-8 lg:inset-12 z-[61] bg-surface dark:bg-surface-100 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="p-4 md:p-6 border-b border-surface-200 dark:border-surface-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl md:text-2xl font-bold text-text-primary">
                          Select Hospital Location
                        </h2>
                        <p className="text-sm text-text-secondary mt-1">
                          Choose a nearby hospital for your in-person appointment
                        </p>
                      </div>
                      <button
                        onClick={() => setShowHospitalMap(false)}
                        className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
                      >
                        <X className="h-5 w-5 text-text-secondary" />
                      </button>
                    </div>
                  </div>

                  {/* Modal Content */}
                  <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                    {/* Hospital List */}
                    <div className="w-full md:w-1/3 lg:w-2/5 p-4 overflow-y-auto border-r border-surface-200 dark:border-surface-700">
                      <div className="space-y-3">
                        {nearbyHospitals.map((hospital) => (
                          <Card
                            key={hospital.id}
                            className={`p-4 cursor-pointer transition-all ${
                              selectedHospital?.id === hospital.id
                                ? 'ring-2 ring-brand bg-brand/5'
                                : 'hover:shadow-md'
                            }`}
                            onClick={() => handleHospitalSelect(hospital)}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h4 className="font-semibold text-text-primary">
                                  {hospital.name}
                                </h4>
                                <p className="text-xs text-text-secondary mt-1">
                                  {hospital.address}
                                </p>
                              </div>
                              <Badge variant={hospital.emergencyAvailable ? 'error' : 'info'} size="sm">
                                {hospital.distance} km
                              </Badge>
                            </div>
                            
                            <div className="flex items-center gap-3 text-xs text-text-secondary mt-3">
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-status-warning text-status-warning" />
                                <span>{hospital.rating}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                <span>{hospital.availableDoctors} doctors</span>
                              </div>
                              {hospital.emergencyAvailable && (
                                <Badge variant="error" size="sm">
                                  ER Available
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-2 mt-3">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openInMaps(hospital);
                                }}
                                icon={<Navigation className="h-3 w-3" />}
                              >
                                Directions
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleHospitalSelect(hospital);
                                }}
                              >
                                Select
                              </Button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>

                    {/* Map */}
                    <div className="flex-1 relative">
                      {loadingLocation ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-surface-50 dark:bg-surface-100">
                          <div className="text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-brand mx-auto mb-2" />
                            <p className="text-sm text-text-secondary">Getting your location...</p>
                          </div>
                        </div>
                      ) : (
                        <MapContainer
                          center={userLocation || { lat: 40.7589, lng: -73.9851 }}
                          zoom={13}
                          className="h-full w-full"
                        >
                          <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          />
                          
                          {/* User Location Marker */}
                          {userLocation && (
                            <Marker position={[userLocation.lat, userLocation.lng]}>
                              <Popup>
                                <div className="text-sm">
                                  <p className="font-semibold">Your Location</p>
                                </div>
                              </Popup>
                            </Marker>
                          )}
                          
                          {/* Hospital Markers */}
                          {nearbyHospitals.map((hospital) => (
                            <Marker
                              key={hospital.id}
                              position={[hospital.coordinates.lat, hospital.coordinates.lng]}
                              icon={hospitalIcon}
                              eventHandlers={{
                                click: () => handleHospitalSelect(hospital),
                              }}
                            >
                              <Popup>
                                <div className="text-sm">
                                  <p className="font-semibold">{hospital.name}</p>
                                  <p className="text-xs text-gray-600 mt-1">{hospital.address}</p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <Badge variant="info" size="sm">{hospital.distance} km</Badge>
                                    <Badge variant="success" size="sm">⭐ {hospital.rating}</Badge>
                                  </div>
                                  <div className="mt-2 space-y-1">
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      onClick={() => handleHospitalSelect(hospital)}
                                      className="w-full"
                                    >
                                      Select Hospital
                                    </Button>
                                    <Button
                                      variant="secondary"
                                      size="sm"
                                      onClick={() => openInMaps(hospital)}
                                      className="w-full"
                                    >
                                      Get Directions
                                    </Button>
                                  </div>
                                </div>
                              </Popup>
                            </Marker>
                          ))}
                        </MapContainer>
                      )}
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
};
