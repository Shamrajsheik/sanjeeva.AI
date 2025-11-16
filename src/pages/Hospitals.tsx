import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin, Navigation, Phone, Clock, Star, Filter,
  Search, ChevronRight, AlertCircle, Shield, Activity,
  Car, Navigation2, Info, ExternalLink, Loader2,
  Building2 as HospitalIcon, Stethoscope, Users, Hotel
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import { useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@/styles/map.css';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom hospital icon
const hospitalIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <circle cx="12" cy="12" r="10" fill="#dc2626"/>
      <rect x="10" y="7" width="4" height="10" fill="white"/>
      <rect x="7" y="10" width="10" height="4" fill="white"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// Custom user location icon
const userLocationIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
      <circle cx="12" cy="12" r="8" fill="#3b82f6" opacity="0.3"/>
      <circle cx="12" cy="12" r="4" fill="#3b82f6"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12],
});

// Map component to handle map centering
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

interface Hospital {
  id: string;
  name: string;
  type: 'general' | 'emergency' | 'specialty' | 'clinic';
  address: string;
  distance: number;
  rating: number;
  reviews: number;
  phone: string;
  coordinates: { lat: number; lng: number };
  specialties: string[];
  emergency: boolean;
  availability: {
    emergency: boolean;
    beds: number;
    waitTime: number;
  };
  openNow: boolean;
  hours: string;
  image: string;
}

export const Hospitals: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'emergency' | 'general' | 'specialty'>('all');
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [directionsMode, setDirectionsMode] = useState(false);
  const [travelMode, setTravelMode] = useState<'driving' | 'walking' | 'transit'>('driving');
  
  const location = useLocation();
  const { toast } = useToast();
  const isEmergency = location.state?.emergency || false;

  // Mock hospital data
  const mockHospitals: Hospital[] = [
    {
      id: '1',
      name: 'Apollo Hospital',
      type: 'emergency',
      address: 'Sarita Vihar, Delhi Mathura Road, New Delhi',
      distance: 2.3,
      rating: 4.8,
      reviews: 1234,
      phone: '+91 11 2987 1090',
      coordinates: { lat: 28.6139, lng: 77.2090 },
      specialties: ['Emergency Care', 'Cardiology', 'Neurology', 'Pediatrics'],
      emergency: true,
      availability: {
        emergency: true,
        beds: 45,
        waitTime: 15
      },
      openNow: true,
      hours: '24/7',
      image: 'https://via.placeholder.com/400x200'
    },
    {
      id: '2',
      name: 'Fortis Hospital',
      type: 'general',
      address: 'Sector 44, Opposite HUDA City Centre, Gurgaon',
      distance: 3.5,
      rating: 4.6,
      reviews: 892,
      phone: '+91 124 496 2200',
      coordinates: { lat: 28.4595, lng: 77.0266 },
      specialties: ['General Medicine', 'Surgery', 'Maternity', 'ICU'],
      emergency: true,
      availability: {
        emergency: true,
        beds: 120,
        waitTime: 25
      },
      openNow: true,
      hours: '24/7',
      image: 'https://via.placeholder.com/400x200'
    },
    {
      id: '3',
      name: 'Max Super Speciality Hospital',
      type: 'specialty',
      address: 'Press Enclave Road, Saket, New Delhi',
      distance: 5.2,
      rating: 4.9,
      reviews: 567,
      phone: '+91 11 2651 5050',
      coordinates: { lat: 28.5672, lng: 77.2100 },
      specialties: ['Orthopedics', 'Sports Medicine', 'Physical Therapy'],
      emergency: false,
      availability: {
        emergency: false,
        beds: 30,
        waitTime: 0
      },
      openNow: true,
      hours: '8:00 AM - 8:00 PM',
      image: 'https://via.placeholder.com/400x200'
    },
    {
      id: '4',
      name: 'Rainbow Children\'s Hospital',
      type: 'specialty',
      address: 'Road No 2, Banjara Hills, Hyderabad',
      distance: 4.1,
      rating: 4.7,
      reviews: 445,
      phone: '+91 40 4412 5555',
      coordinates: { lat: 17.4400, lng: 78.3489 },
      specialties: ['Pediatrics', 'Pediatric Surgery', 'NICU'],
      emergency: true,
      availability: {
        emergency: true,
        beds: 80,
        waitTime: 20
      },
      openNow: true,
      hours: '24/7',
      image: 'https://via.placeholder.com/400x200'
    }
  ];

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(userCoords);
          setIsLoadingLocation(false);
          
          // Sort hospitals by distance
          const sortedHospitals = mockHospitals.sort((a, b) => a.distance - b.distance);
          setHospitals(sortedHospitals);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsLoadingLocation(false);
          toast.error('Location Error', 'Unable to get your location. Showing default hospitals.');
          
          // Use default location (New Delhi, India)
          const defaultLocation = { lat: 28.6139, lng: 77.2090 };
          setUserLocation(defaultLocation);
          setHospitals(mockHospitals);
        }
      );
    } else {
      setIsLoadingLocation(false);
      toast.error('Location Not Supported', 'Your browser doesn\'t support location services.');
      setHospitals(mockHospitals);
    }
  }, []);

  const showDirections = (hospital: Hospital) => {
    if (!userLocation) {
      toast.error('Location Required', 'Please enable location services to get directions.');
      return;
    }
    
    setSelectedHospital(hospital);
    setDirectionsMode(true);
    
    // OpenStreetMap doesn't have built-in directions, but we can show the route info
    console.log('Showing directions from', userLocation, 'to', hospital.coordinates);
    
    // Calculate approximate route
    toast.info('Calculating Route', `Finding best route to ${hospital.name}`);
  };

  const openInMaps = (hospital: Hospital) => {
    // Open in OpenStreetMap with directions
    const url = `https://www.openstreetmap.org/directions?from=${userLocation?.lat},${userLocation?.lng}&to=${hospital.coordinates.lat},${hospital.coordinates.lng}#map=14/${hospital.coordinates.lat}/${hospital.coordinates.lng}`;
    window.open(url, '_blank');
  };

  const callHospital = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const filteredHospitals = hospitals.filter(hospital => {
    const matchesSearch = hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          hospital.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          hospital.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = filterType === 'all' || 
                          (filterType === 'emergency' && hospital.emergency) ||
                          (filterType === hospital.type);
    
    return matchesSearch && matchesFilter;
  });

  const getWaitTimeColor = (minutes: number) => {
    if (minutes <= 15) return 'text-green-600 bg-green-50 dark:bg-green-500/10';
    if (minutes <= 30) return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10';
    return 'text-red-600 bg-red-50 dark:bg-red-500/10';
  };

  const getTravelIcon = (mode: string) => {
    switch (mode) {
      case 'driving': return Car;
      case 'walking': return Users;
      case 'transit': return Navigation2;
      default: return Car;
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Header */}
      <div className={`${isEmergency ? 'bg-gradient-to-r from-red-600 to-red-500' : 'bg-gradient-to-r from-brand to-brand-dark'} text-white p-6`}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <HospitalIcon className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">
                  {isEmergency ? 'Emergency Rooms Near You' : 'Nearby Hospitals'}
                </h1>
                <p className={`${isEmergency ? 'text-red-100' : 'text-brand-contrast/80'} mt-1`}>
                  {isEmergency 
                    ? 'Showing nearest emergency facilities' 
                    : 'Find healthcare facilities in your area'}
                </p>
              </div>
            </div>
            {isEmergency && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => window.location.href = 'tel:911'}
                icon={<Phone className="h-5 w-5" />}
                className="bg-white text-red-600 hover:bg-red-50"
              >
                Call 911
              </Button>
            )}
          </div>

          {/* Search and Filter */}
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search hospitals, specialties, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-10 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/60" />
            </div>
            
            <div className="flex gap-2">
              {(['all', 'emergency', 'general', 'specialty'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all capitalize ${
                    filterType === type
                      ? 'bg-white text-brand'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {type === 'all' ? 'All' : type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Map Section */}
          <div className="lg:sticky lg:top-6 h-[500px]">
            <Card className="h-full overflow-hidden">
              {isLoadingLocation ? (
                <div className="h-full flex items-center justify-center bg-surface-100 dark:bg-surface-200">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 text-brand animate-spin mx-auto mb-3" />
                    <p className="text-text-secondary">Getting your location...</p>
                  </div>
                </div>
              ) : userLocation ? (
                <div className="h-full relative">
                  <MapContainer
                    center={[userLocation.lat, userLocation.lng]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    className="rounded-lg"
                  >
                    <MapController center={[userLocation.lat, userLocation.lng]} />
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    
                    {/* User Location Marker */}
                    <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
                      <Popup>
                        <div className="text-center">
                          <p className="font-semibold">Your Location</p>
                        </div>
                      </Popup>
                    </Marker>
                    
                    {/* Hospital Markers */}
                    {filteredHospitals.map((hospital) => (
                      <Marker
                        key={hospital.id}
                        position={[hospital.coordinates.lat, hospital.coordinates.lng]}
                        icon={hospitalIcon}
                        eventHandlers={{
                          click: () => {
                            setSelectedHospital(hospital);
                          },
                        }}
                      >
                        <Popup>
                          <div className="p-2">
                            <h3 className="font-semibold">{hospital.name}</h3>
                            <p className="text-sm text-gray-600">{hospital.address}</p>
                            <p className="text-sm mt-1">
                              <span className="font-medium">{hospital.distance} km away</span>
                            </p>
                            {hospital.emergency && (
                              <p className="text-xs text-red-600 mt-1">Emergency Services Available</p>
                            )}
                            <div className="flex gap-2 mt-2">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => showDirections(hospital)}
                              >
                                Directions
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => callHospital(hospital.phone)}
                              >
                                Call
                              </Button>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center bg-surface-100 dark:bg-surface-200">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-brand mx-auto mb-3" />
                    <p className="text-text-primary font-semibold">Location Not Available</p>
                    <p className="text-sm text-text-secondary">Please enable location services</p>
                  </div>
                </div>
              )}
              
              {/* Map Controls Overlay */}
              {directionsMode && userLocation && (
                    <div className="absolute top-4 left-4 right-4 bg-surface/95 dark:bg-surface-100/95 backdrop-blur-sm rounded-lg p-4 shadow-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-text-primary">Directions</h3>
                        <button
                          onClick={() => setDirectionsMode(false)}
                          className="text-text-secondary hover:text-text-primary"
                        >
                          ✕
                        </button>
                      </div>
                      
                      <div className="flex gap-2 mb-3">
                        {(['driving', 'walking', 'transit'] as const).map(mode => {
                          const Icon = getTravelIcon(mode);
                          return (
                            <button
                              key={mode}
                              onClick={() => setTravelMode(mode)}
                              className={`flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                                travelMode === mode
                                  ? 'bg-brand text-brand-contrast'
                                  : 'bg-surface-100 dark:bg-surface-200 text-text-secondary hover:text-text-primary'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                              <span className="text-xs capitalize">{mode}</span>
                            </button>
                          );
                        })}
                      </div>
                      
                      {selectedHospital && (
                        <div className="text-sm">
                          <p className="text-text-secondary mb-1">From: Your location</p>
                          <p className="text-text-secondary mb-2">To: {selectedHospital.name}</p>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-text-primary">
                              {selectedHospital.distance} km • ~{Math.round(selectedHospital.distance * 3)} min
                            </span>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => openInMaps(selectedHospital)}
                              icon={<ExternalLink className="h-4 w-4" />}
                            >
                              Open in Maps
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
            </Card>
          </div>

          {/* Hospital List */}
          <div className="space-y-4">
            {isEmergency && (
              <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-500/10">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-text-primary">Emergency Mode Active</h3>
                      <p className="text-sm text-text-secondary mt-1">
                        Showing hospitals with emergency departments. Call 911 for immediate assistance.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {filteredHospitals.map((hospital) => (
              <motion.div
                key={hospital.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Card variant="interactive" hoverable>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-brand/10 rounded-lg">
                            <HospitalIcon className="h-6 w-6 text-brand" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-text-primary">
                              {hospital.name}
                            </h3>
                            <p className="text-sm text-text-secondary mt-1">
                              {hospital.address}
                            </p>
                            
                            <div className="flex items-center gap-4 mt-2">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4 text-text-tertiary" />
                                <span className="text-sm font-medium text-text-primary">
                                  {hospital.distance} km away
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 fill-status-warning text-status-warning" />
                                <span className="text-sm font-medium">{hospital.rating}</span>
                                <span className="text-sm text-text-tertiary">({hospital.reviews})</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {hospital.emergency && (
                        <Badge variant="error" className="animate-pulse">
                          <Shield className="h-3 w-3 mr-1" />
                          Emergency
                        </Badge>
                      )}
                    </div>

                    {/* Availability Info */}
                    {hospital.emergency && (
                      <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-surface-50 dark:bg-surface-200 rounded-lg">
                        <div className="text-center">
                          <Clock className="h-5 w-5 text-text-tertiary mx-auto mb-1" />
                          <p className={`text-sm font-semibold ${getWaitTimeColor(hospital.availability.waitTime)}`}>
                            {hospital.availability.waitTime} min
                          </p>
                          <p className="text-xs text-text-tertiary">Wait time</p>
                        </div>
                        <div className="text-center">
                          <Hotel className="h-5 w-5 text-text-tertiary mx-auto mb-1" />
                          <p className="text-sm font-semibold text-text-primary">
                            {hospital.availability.beds}
                          </p>
                          <p className="text-xs text-text-tertiary">Beds available</p>
                        </div>
                        <div className="text-center">
                          <Activity className="h-5 w-5 text-text-tertiary mx-auto mb-1" />
                          <p className="text-sm font-semibold text-green-600">
                            {hospital.openNow ? 'Open' : 'Closed'}
                          </p>
                          <p className="text-xs text-text-tertiary">{hospital.hours}</p>
                        </div>
                      </div>
                    )}

                    {/* Specialties */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {hospital.specialties.slice(0, 3).map((specialty) => (
                        <Badge key={specialty} variant="secondary" size="sm">
                          {specialty}
                        </Badge>
                      ))}
                      {hospital.specialties.length > 3 && (
                        <Badge variant="secondary" size="sm">
                          +{hospital.specialties.length - 3} more
                        </Badge>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => showDirections(hospital)}
                        icon={<Navigation className="h-4 w-4" />}
                      >
                        Get Directions
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => callHospital(hospital.phone)}
                        icon={<Phone className="h-4 w-4" />}
                      >
                        Call
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedHospital(hospital)}
                        icon={<Info className="h-4 w-4" />}
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}

            {filteredHospitals.length === 0 && (
              <Card className="text-center py-12">
                <HospitalIcon className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  No hospitals found
                </h3>
                <p className="text-text-secondary">
                  Try adjusting your search or filter criteria
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Hospital Details Modal */}
      {selectedHospital && !directionsMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-text-primary">Hospital Details</h2>
                <button
                  onClick={() => setSelectedHospital(null)}
                  className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg text-text-primary">{selectedHospital.name}</h3>
                  <p className="text-text-secondary">{selectedHospital.address}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-text-secondary mb-1">Phone</p>
                    <p className="font-medium text-text-primary">{selectedHospital.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">Hours</p>
                    <p className="font-medium text-text-primary">{selectedHospital.hours}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">Distance</p>
                    <p className="font-medium text-text-primary">{selectedHospital.distance} km</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary mb-1">Rating</p>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-status-warning text-status-warning" />
                      <span className="font-medium text-text-primary">{selectedHospital.rating}</span>
                      <span className="text-sm text-text-tertiary">({selectedHospital.reviews})</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-text-secondary mb-2">Specialties & Services</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedHospital.specialties.map((specialty) => (
                      <Badge key={specialty} variant="secondary">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>

                {selectedHospital.emergency && (
                  <Card className="bg-surface-50 dark:bg-surface-200">
                    <div className="p-4">
                      <h4 className="font-medium text-text-primary mb-3">Emergency Department</h4>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <Clock className="h-5 w-5 text-text-tertiary mx-auto mb-1" />
                          <p className={`text-sm font-semibold ${getWaitTimeColor(selectedHospital.availability.waitTime)}`}>
                            {selectedHospital.availability.waitTime} min
                          </p>
                          <p className="text-xs text-text-tertiary">Wait time</p>
                        </div>
                        <div>
                          <Hotel className="h-5 w-5 text-text-tertiary mx-auto mb-1" />
                          <p className="text-sm font-semibold text-text-primary">
                            {selectedHospital.availability.beds}
                          </p>
                          <p className="text-xs text-text-tertiary">Beds</p>
                        </div>
                        <div>
                          <Activity className="h-5 w-5 text-text-tertiary mx-auto mb-1" />
                          <p className="text-sm font-semibold text-green-600">Active</p>
                          <p className="text-xs text-text-tertiary">24/7</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                <div className="flex gap-3">
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      showDirections(selectedHospital);
                      setSelectedHospital(null);
                    }}
                    icon={<Navigation className="h-5 w-5" />}
                  >
                    Get Directions
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => callHospital(selectedHospital.phone)}
                    icon={<Phone className="h-5 w-5" />}
                  >
                    Call Hospital
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};