import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, Phone, MapPin, Clock, Truck,
  Heart, Activity, Shield, Navigation, CheckCircle,
  Loader2, ChevronRight, X, AlertOctagon, Building2,
  PhoneCall, MessageCircle, User, Info, FileText
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
}

interface EmergencyStatus {
  status: 'idle' | 'requesting' | 'connected' | 'dispatched' | 'resolved';
  message: string;
  eta?: number;
  ambulanceId?: string;
  hospitalName?: string;
}

export const Emergency: React.FC = () => {
  const [emergencyStatus, setEmergencyStatus] = useState<EmergencyStatus>({
    status: 'idle',
    message: ''
  });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [emergencyType, setEmergencyType] = useState<string>('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [nearestHospital, setNearestHospital] = useState<any>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Emergency contacts mock data
  const emergencyContacts: EmergencyContact[] = [
    {
      id: '1',
      name: 'John Doe',
      relationship: 'Spouse',
      phone: '+1 (555) 123-4567',
      isPrimary: true
    },
    {
      id: '2',
      name: 'Jane Smith',
      relationship: 'Parent',
      phone: '+1 (555) 987-6543',
      isPrimary: false
    }
  ];

  const emergencyTypes = [
    { id: 'cardiac', label: 'Heart Attack', icon: Heart, color: 'text-red-500' },
    { id: 'breathing', label: 'Breathing Difficulty', icon: Activity, color: 'text-blue-500' },
    { id: 'injury', label: 'Severe Injury', icon: Shield, color: 'text-orange-500' },
    { id: 'other', label: 'Other Emergency', icon: AlertTriangle, color: 'text-yellow-500' }
  ];

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Location Error', 'Unable to get your location. Please enable location services.');
        }
      );
    }

    // Initialize WebSocket connection for real-time updates
    const websocket = new WebSocket('wss://api.sanjeeva.ai/emergency');
    
    websocket.onopen = () => {
      console.log('Emergency WebSocket connected');
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleEmergencyUpdate(data);
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setWs(websocket);

    return () => {
      if (websocket.readyState === WebSocket.OPEN) {
        websocket.close();
      }
    };
  }, []);

  const handleEmergencyUpdate = (data: any) => {
    switch (data.type) {
      case 'status_update':
        setEmergencyStatus({
          status: data.status,
          message: data.message,
          eta: data.eta,
          ambulanceId: data.ambulanceId,
          hospitalName: data.hospitalName
        });
        break;
      case 'hospital_assigned':
        setNearestHospital(data.hospital);
        break;
      default:
        break;
    }
  };

  const initiateEmergency = () => {
    if (!emergencyType) {
      toast.error('Selection Required', 'Please select the type of emergency');
      return;
    }
    setShowConfirmation(true);
  };

  const confirmEmergency = async () => {
    setShowConfirmation(false);
    setEmergencyStatus({
      status: 'requesting',
      message: 'Connecting to emergency services...'
    });

    // Simulate API call to emergency endpoint
    try {
      // Mock emergency request
      setTimeout(() => {
        setEmergencyStatus({
          status: 'connected',
          message: 'Emergency services notified'
        });
        toast.success('Emergency Alert Sent', 'Help is on the way!');

        // Simulate dispatch after 3 seconds
        setTimeout(() => {
          setEmergencyStatus({
            status: 'dispatched',
            message: 'Ambulance dispatched',
            eta: 8,
            ambulanceId: 'AMB-2024',
            hospitalName: 'City Medical Center'
          });
          
          setNearestHospital({
            name: 'City Medical Center',
            distance: '2.3 km',
            eta: '8 minutes',
            address: '123 Medical Drive',
            phone: '+1 (555) 911-0000'
          });
        }, 3000);
      }, 2000);

      // Send WebSocket message
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'emergency_request',
          userId: user?.id,
          emergencyType,
          location: userLocation,
          additionalInfo,
          timestamp: new Date().toISOString()
        }));
      }

      // Notify emergency contacts
      emergencyContacts.forEach(contact => {
        console.log(`Notifying ${contact.name} at ${contact.phone}`);
      });

    } catch (error) {
      console.error('Emergency request failed:', error);
      toast.error('Connection Failed', 'Please call 911 directly');
      setEmergencyStatus({
        status: 'idle',
        message: ''
      });
    }
  };

  const cancelEmergency = () => {
    setShowConfirmation(false);
    setEmergencyType('');
    setAdditionalInfo('');
  };

  const callEmergencyNumber = () => {
    window.location.href = 'tel:911';
  };

  const navigateToHospital = () => {
    navigate('/hospitals', { state: { emergency: true } });
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Emergency Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-500 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Emergency Services</h1>
                <p className="text-red-100 mt-1">Get immediate medical assistance</p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="lg"
              onClick={callEmergencyNumber}
              icon={<Phone className="h-5 w-5" />}
              className="bg-white text-red-600 hover:bg-red-50"
            >
              Call 911
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Emergency Status Display */}
        <AnimatePresence mode="wait">
          {emergencyStatus.status !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6"
            >
              <Card className={`border-2 ${
                emergencyStatus.status === 'dispatched' ? 'border-green-500 bg-green-50 dark:bg-green-500/10' :
                emergencyStatus.status === 'connected' ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10' :
                'border-orange-500 bg-orange-50 dark:bg-orange-500/10'
              }`}>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {emergencyStatus.status === 'requesting' ? (
                        <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
                      ) : emergencyStatus.status === 'dispatched' ? (
                        <Truck className="h-8 w-8 text-green-500" />
                      ) : (
                        <CheckCircle className="h-8 w-8 text-blue-500" />
                      )}
                      <div>
                        <h2 className="text-xl font-bold text-text-primary">
                          {emergencyStatus.message}
                        </h2>
                        {emergencyStatus.eta && (
                          <p className="text-text-secondary mt-1">
                            Estimated arrival: <span className="font-bold">{emergencyStatus.eta} minutes</span>
                          </p>
                        )}
                        {emergencyStatus.ambulanceId && (
                          <p className="text-sm text-text-tertiary">
                            Ambulance ID: {emergencyStatus.ambulanceId}
                          </p>
                        )}
                      </div>
                    </div>
                    {emergencyStatus.status === 'dispatched' && nearestHospital && (
                      <div className="text-right">
                        <p className="font-semibold text-text-primary">{nearestHospital.name}</p>
                        <p className="text-sm text-text-secondary">{nearestHospital.distance} away</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={navigateToHospital}
                          icon={<Navigation className="h-4 w-4" />}
                        >
                          Get Directions
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Progress Indicator */}
                  {emergencyStatus.status === 'dispatched' && (
                    <div className="mt-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-text-secondary">Ambulance en route</span>
                        <span className="text-sm font-medium text-text-primary">
                          {emergencyStatus.eta} min remaining
                        </span>
                      </div>
                      <div className="h-2 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-green-500"
                          initial={{ width: '0%' }}
                          animate={{ width: '60%' }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Emergency Type Selection */}
        {emergencyStatus.status === 'idle' && (
          <>
            <Card className="mb-6">
              <div className="p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">
                  What type of emergency are you experiencing?
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {emergencyTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.id}
                        onClick={() => setEmergencyType(type.id)}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          emergencyType === type.id
                            ? 'border-red-500 bg-red-50 dark:bg-red-500/10'
                            : 'border-surface-200 dark:border-surface-700 hover:border-red-300'
                        }`}
                      >
                        <Icon className={`h-8 w-8 ${type.color} mx-auto mb-2`} />
                        <p className="text-sm font-medium text-text-primary">{type.label}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Additional Information (Optional)
                  </label>
                  <textarea
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    placeholder="Describe symptoms or situation..."
                    rows={3}
                    className="input"
                  />
                </div>

                <div className="mt-6 flex gap-3">
                  <Button
                    variant="danger"
                    size="lg"
                    fullWidth
                    onClick={initiateEmergency}
                    icon={<AlertOctagon className="h-5 w-5" />}
                    disabled={!emergencyType}
                  >
                    Request Emergency Assistance
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={navigateToHospital}
                    icon={<Building2 className="h-5 w-5" />}
                  >
                    Find Nearest Hospital
                  </Button>
                </div>
              </div>
            </Card>

            {/* Emergency Contacts */}
            <Card className="mb-6">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-4">
                  Emergency Contacts
                </h3>
                <div className="space-y-3">
                  {emergencyContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-200 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-surface-200 dark:bg-surface-300 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-text-secondary" />
                        </div>
                        <div>
                          <p className="font-medium text-text-primary">
                            {contact.name}
                            {contact.isPrimary && (
                              <Badge variant="primary" size="sm" className="ml-2">Primary</Badge>
                            )}
                          </p>
                          <p className="text-sm text-text-secondary">{contact.relationship}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.location.href = `tel:${contact.phone}`}
                          icon={<PhoneCall className="h-4 w-4" />}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<MessageCircle className="h-4 w-4" />}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={callEmergencyNumber}>
                <Phone className="h-12 w-12 text-red-500 mx-auto mb-3" />
                <h3 className="font-semibold text-text-primary mb-1">Call 911</h3>
                <p className="text-sm text-text-secondary">Direct emergency line</p>
              </Card>

              <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={navigateToHospital}>
                <MapPin className="h-12 w-12 text-blue-500 mx-auto mb-3" />
                <h3 className="font-semibold text-text-primary mb-1">Nearest ER</h3>
                <p className="text-sm text-text-secondary">Find closest emergency room</p>
              </Card>

              <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigate('/health-records')}>
                <FileText className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <h3 className="font-semibold text-text-primary mb-1">Medical Info</h3>
                <p className="text-sm text-text-secondary">Access health records</p>
              </Card>
            </div>
          </>
        )}

        {/* Important Information */}
        <Card className="mt-6 border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-500/10">
          <div className="p-6">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div>
                <h3 className="font-semibold text-text-primary mb-2">Important Information</h3>
                <ul className="text-sm text-text-secondary space-y-1">
                  <li>• This service is for medical emergencies only</li>
                  <li>• For life-threatening situations, always call 911 directly</li>
                  <li>• Keep your phone nearby and charged</li>
                  <li>• Ensure location services are enabled for accurate assistance</li>
                </ul>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={cancelEmergency}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <Card className="max-w-md w-full">
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-red-100 dark:bg-red-500/20 rounded-lg">
                      <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                    </div>
                    <h2 className="text-xl font-bold text-text-primary">Confirm Emergency Request</h2>
                  </div>
                  
                  <p className="text-text-secondary mb-6">
                    You are about to request emergency medical assistance. This will:
                  </p>
                  
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm text-text-primary">
                        Alert emergency services with your location
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm text-text-primary">
                        Notify your emergency contacts
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm text-text-primary">
                        Share your medical information with responders
                      </span>
                    </li>
                  </ul>

                  <div className="flex gap-3">
                    <Button
                      variant="danger"
                      fullWidth
                      onClick={confirmEmergency}
                      icon={<AlertOctagon className="h-5 w-5" />}
                    >
                      Confirm Emergency
                    </Button>
                    <Button
                      variant="outline"
                      fullWidth
                      onClick={cancelEmergency}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};