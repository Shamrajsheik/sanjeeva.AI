import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Video, VideoOff, Mic, MicOff, Phone, PhoneOff,
  MessageCircle, Calendar, Clock, User, Star,
  Settings, Volume2, VolumeX, Monitor, Maximize,
  Minimize, Camera, Users, ChevronRight, Search,
  Filter, Plus, CheckCircle, AlertCircle, Wifi
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/hooks/useToast';
import { formatDate, formatCurrency } from '@/lib/utils';

interface Consultation {
  id: string;
  doctor: {
    name: string;
    specialty: string;
    avatar: string;
    rating: number;
    experience: number;
  };
  date: Date;
  time: string;
  duration: number;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  type: 'video' | 'audio';
  notes?: string;
  prescription?: boolean;
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  rating: number;
  experience: number;
  consultationFee: number;
  availability: string[];
  languages: string[];
  about: string;
  isOnline: boolean;
}

export const Consultations: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'doctors'>('upcoming');
  const [inCall, setInCall] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  // Mock data
  const consultations: Consultation[] = [
    {
      id: '1',
      doctor: {
        name: 'Dr. Sarah Chen',
        specialty: 'Cardiologist',
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
        rating: 4.9,
        experience: 12,
      },
      date: new Date('2024-02-20'),
      time: '10:00 AM',
      duration: 30,
      status: 'scheduled',
      type: 'video',
    },
    {
      id: '2',
      doctor: {
        name: 'Dr. Michael Ross',
        specialty: 'General Physician',
        avatar: 'https://ui-avatars.com/api/?name=Michael+Ross&background=fb923c&color=fff',
        rating: 4.8,
        experience: 8,
      },
      date: new Date('2024-02-18'),
      time: '2:30 PM',
      duration: 20,
      status: 'completed',
      type: 'video',
      prescription: true,
    },
  ];

  const availableDoctors: Doctor[] = [
    {
      id: '1',
      name: 'Dr. Priya Sharma',
      specialty: 'Cardiologist',
      avatar: 'https://ui-avatars.com/api/?name=Priya+Sharma&background=14b8a6&color=fff',
      rating: 4.9,
      experience: 12,
      consultationFee: 1200,
      availability: ['Mon', 'Wed', 'Fri'],
      languages: ['English', 'Hindi', 'Punjabi'],
      about: 'Specialized in heart diseases with over 12 years of experience.',
      isOnline: true,
    },
    {
      id: '2',
      name: 'Dr. Amit Patel',
      specialty: 'General Physician',
      avatar: 'https://ui-avatars.com/api/?name=Amit+Patel&background=fb923c&color=fff',
      rating: 4.8,
      experience: 8,
      consultationFee: 800,
      availability: ['Mon', 'Tue', 'Thu', 'Fri'],
      languages: ['English', 'Hindi', 'Gujarati'],
      about: 'Family medicine expert providing comprehensive healthcare.',
      isOnline: false,
    },
    {
      id: '3',
      name: 'Dr. Kavita Singh',
      specialty: 'Dermatologist',
      avatar: 'https://ui-avatars.com/api/?name=Kavita+Singh&background=a855f7&color=fff',
      rating: 4.7,
      experience: 10,
      consultationFee: 1000,
      availability: ['Tue', 'Thu', 'Sat'],
      languages: ['English', 'Hindi', 'Marathi'],
      about: 'Expert in skin conditions and cosmetic dermatology.',
      isOnline: true,
    },
    {
      id: '4',
      name: 'Dr. Vikram Reddy',
      specialty: 'Psychiatrist',
      avatar: 'https://ui-avatars.com/api/?name=Vikram+Reddy&background=3b82f6&color=fff',
      rating: 4.9,
      experience: 15,
      consultationFee: 1500,
      availability: ['Mon', 'Wed', 'Fri', 'Sat'],
      languages: ['English', 'Hindi', 'Telugu'],
      about: 'Mental health specialist with expertise in anxiety and depression.',
      isOnline: true,
    },
  ];

  useEffect(() => {
    // Initialize local video stream
    if (inCall && localVideoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: isVideoOn, audio: isAudioOn })
        .then(stream => {
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error('Error accessing media devices:', err);
          toast.error('Camera Error', 'Unable to access camera or microphone');
        });
    }
  }, [inCall, isVideoOn, isAudioOn]);

  const startCall = (consultation: Consultation) => {
    setInCall(true);
    toast.success('Joining call', `Connecting to ${consultation.doctor.name}...`);
  };

  const endCall = () => {
    setInCall(false);
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    toast.info('Call ended', 'Your consultation has ended');
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => {
        track.enabled = !isVideoOn;
      });
    }
  };

  const toggleAudio = () => {
    setIsAudioOn(!isAudioOn);
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => {
        track.enabled = !isAudioOn;
      });
    }
  };

  const bookConsultation = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    toast.info('Booking', `Opening booking form for ${doctor.name}`);
  };

  const filteredDoctors = availableDoctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  // Video Call Interface
  if (inCall) {
    return (
      <div className="fixed inset-0 bg-surface-900 z-50 flex flex-col">
        {/* Call Header */}
        <div className="bg-surface-800 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar
              src="https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff"
              name="Dr. Sarah Chen"
              size="md"
            />
            <div>
              <h3 className="font-semibold text-white">Dr. Sarah Chen</h3>
              <p className="text-sm text-gray-300">Cardiologist</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success" className="animate-pulse">
              <Wifi className="h-3 w-3 mr-1" />
              Connected
            </Badge>
            <span className="text-white">00:12:45</span>
          </div>
        </div>

        {/* Video Area */}
        <div className="flex-1 relative bg-black">
          {/* Remote Video */}
          <video
            ref={remoteVideoRef}
            className="w-full h-full object-cover"
            autoPlay
            playsInline
          />
          
          {/* Local Video */}
          <div className="absolute top-4 right-4 w-48 h-36 bg-surface-800 rounded-lg overflow-hidden shadow-2xl">
            {isVideoOn ? (
              <video
                ref={localVideoRef}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
                muted
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <VideoOff className="h-8 w-8 text-gray-400" />
              </div>
            )}
          </div>

          {/* Demo Message */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
            <Video className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-300 text-lg">Video consultation in progress</p>
            <p className="text-gray-500 text-sm mt-2">This is a demo interface</p>
          </div>
        </div>

        {/* Call Controls */}
        <div className="bg-surface-800 p-6">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={toggleAudio}
              className={`p-4 rounded-full transition-colors ${
                isAudioOn 
                  ? 'bg-surface-700 hover:bg-surface-600 text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {isAudioOn ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
            </button>
            
            <button
              onClick={toggleVideo}
              className={`p-4 rounded-full transition-colors ${
                isVideoOn 
                  ? 'bg-surface-700 hover:bg-surface-600 text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {isVideoOn ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
            </button>

            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="p-4 rounded-full bg-surface-700 hover:bg-surface-600 text-white transition-colors"
            >
              <MessageCircle className="h-6 w-6" />
            </button>

            <button
              onClick={() => toast.info('Screen Share', 'Screen sharing coming soon')}
              className="p-4 rounded-full bg-surface-700 hover:bg-surface-600 text-white transition-colors"
            >
              <Monitor className="h-6 w-6" />
            </button>

            <button
              onClick={endCall}
              className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
            >
              <PhoneOff className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Chat Sidebar */}
        {isChatOpen && (
          <div className="absolute right-0 top-0 h-full w-80 bg-surface dark:bg-surface-100 shadow-2xl">
            <div className="p-4 border-b border-surface-200 dark:border-surface-700">
              <h3 className="font-semibold text-text-primary">Chat</h3>
            </div>
            <div className="flex-1 p-4">
              <p className="text-text-secondary text-center">Chat messages will appear here</p>
            </div>
            <div className="p-4 border-t border-surface-200 dark:border-surface-700">
              <input
                type="text"
                placeholder="Type a message..."
                className="input"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Header */}
      <div className="bg-surface dark:bg-surface-100 border-b border-surface-200 dark:border-surface-700 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Video Consultations</h1>
              <p className="text-text-secondary mt-1">Connect with healthcare providers online</p>
            </div>
            <Button variant="primary" icon={<Plus className="h-5 w-5" />}>
              Schedule Consultation
            </Button>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-4 border-b border-surface-200 dark:border-surface-700">
            {['upcoming', 'history', 'doctors'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`pb-4 px-2 font-medium transition-colors relative capitalize ${
                  activeTab === tab 
                    ? 'text-brand' 
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {tab === 'upcoming' && 'Upcoming Consultations'}
                {tab === 'history' && 'Consultation History'}
                {tab === 'doctors' && 'Available Doctors'}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Upcoming Consultations */}
        {activeTab === 'upcoming' && (
          <motion.div
            className="grid gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {consultations
              .filter(c => c.status === 'scheduled')
              .map((consultation) => (
                <motion.div key={consultation.id} variants={itemVariants}>
                  <Card variant="interactive" hoverable>
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar
                            src={consultation.doctor.avatar}
                            name={consultation.doctor.name}
                            size="lg"
                          />
                          <div>
                            <h3 className="font-semibold text-lg text-text-primary">
                              {consultation.doctor.name}
                            </h3>
                            <p className="text-text-secondary">{consultation.doctor.specialty}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-text-secondary">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDate(consultation.date)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                <span>{consultation.time}</span>
                              </div>
                              <Badge variant="primary">
                                {consultation.duration} mins
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="primary"
                            icon={<Video className="h-5 w-5" />}
                            onClick={() => startCall(consultation)}
                          >
                            Join Call
                          </Button>
                          <Button variant="outline">
                            Reschedule
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}

            {consultations.filter(c => c.status === 'scheduled').length === 0 && (
              <Card className="text-center py-12">
                <Video className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
                <p className="text-text-secondary">No upcoming consultations</p>
                <Button variant="primary" className="mt-4">
                  Book a Consultation
                </Button>
              </Card>
            )}
          </motion.div>
        )}

        {/* Consultation History */}
        {activeTab === 'history' && (
          <motion.div
            className="grid gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {consultations
              .filter(c => c.status === 'completed')
              .map((consultation) => (
                <motion.div key={consultation.id} variants={itemVariants}>
                  <Card variant="interactive" hoverable>
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar
                            src={consultation.doctor.avatar}
                            name={consultation.doctor.name}
                            size="lg"
                          />
                          <div>
                            <h3 className="font-semibold text-lg text-text-primary">
                              {consultation.doctor.name}
                            </h3>
                            <p className="text-text-secondary">{consultation.doctor.specialty}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-text-secondary">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDate(consultation.date)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                <span>{consultation.time}</span>
                              </div>
                              {consultation.prescription && (
                                <Badge variant="success">
                                  Prescription Available
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline">
                            View Details
                          </Button>
                          <Button variant="primary">
                            Book Again
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
          </motion.div>
        )}

        {/* Available Doctors */}
        {activeTab === 'doctors' && (
          <>
            {/* Search Bar */}
            <div className="mb-6 relative">
              <input
                type="text"
                placeholder="Search doctors by name or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
            </div>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {filteredDoctors.map((doctor) => (
                <motion.div key={doctor.id} variants={itemVariants}>
                  <Card variant="interactive" hoverable className="h-full">
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="relative">
                          <Avatar
                            src={doctor.avatar}
                            name={doctor.name}
                            size="lg"
                          />
                          {doctor.isOnline && (
                            <div className="absolute bottom-0 right-0 w-4 h-4 bg-status-success rounded-full border-2 border-surface dark:border-surface-100" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-text-primary">{doctor.name}</h3>
                          <p className="text-sm text-text-secondary">{doctor.specialty}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="h-4 w-4 fill-status-warning text-status-warning" />
                            <span className="text-sm font-medium">{doctor.rating}</span>
                            <span className="text-sm text-text-tertiary">
                              • {doctor.experience} years exp
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-text-secondary mb-4">{doctor.about}</p>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-text-secondary">Consultation Fee</span>
                          <span className="font-semibold text-text-primary">
                            {formatCurrency(doctor.consultationFee)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-text-secondary">Languages</span>
                          <span className="text-text-primary">
                            {doctor.languages.join(', ')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-text-secondary">Available</span>
                          <span className="text-text-primary">
                            {doctor.availability.join(', ')}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        fullWidth
                        onClick={() => bookConsultation(doctor)}
                        disabled={!doctor.isOnline}
                        icon={doctor.isOnline ? <Video className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                      >
                        {doctor.isOnline ? 'Book Now' : 'Schedule'}
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};