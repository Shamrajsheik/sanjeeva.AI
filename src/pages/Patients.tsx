import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, Search, Filter, Plus, ChevronRight, Calendar,
  FileText, Heart, Activity, Pill, Clock, Star,
  Phone, Mail, MapPin, Download, Edit, Eye,
  AlertCircle, TrendingUp, User, MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/hooks/useToast';
import { formatDate } from '@/lib/utils';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  avatar: string;
  email: string;
  phone: string;
  address: string;
  bloodGroup: string;
  allergies: string[];
  conditions: string[];
  lastVisit: Date;
  nextAppointment?: Date;
  status: 'stable' | 'critical' | 'recovering';
  medications: number;
  visitCount: number;
  complianceRate: number;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

interface PatientDetails extends Patient {
  medicalHistory: {
    date: Date;
    diagnosis: string;
    treatment: string;
    doctor: string;
  }[];
  vitalSigns: {
    date: Date;
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    weight: number;
    oxygenLevel: number;
  };
  currentMedications: {
    name: string;
    dosage: string;
    frequency: string;
    startDate: Date;
    endDate?: Date;
  }[];
}

export const Patients: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'stable' | 'critical' | 'recovering'>('all');
  const [selectedPatient, setSelectedPatient] = useState<PatientDetails | null>(null);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const { toast } = useToast();

  // Mock data
  const patients: Patient[] = [
    {
      id: '1',
      name: 'John Doe',
      age: 45,
      gender: 'Male',
      avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=3b82f6&color=fff',
      email: 'john.doe@example.com',
      phone: '+1 234-567-8901',
      address: '123 Main St, New York, NY 10001',
      bloodGroup: 'O+',
      allergies: ['Penicillin', 'Peanuts'],
      conditions: ['Hypertension', 'Type 2 Diabetes'],
      lastVisit: new Date('2024-02-10'),
      nextAppointment: new Date('2024-02-25'),
      status: 'stable',
      medications: 3,
      visitCount: 24,
      complianceRate: 92,
      emergencyContact: {
        name: 'Jane Doe',
        relationship: 'Spouse',
        phone: '+1 234-567-8902',
      },
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      age: 32,
      gender: 'Female',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=ec4899&color=fff',
      email: 'sarah.j@example.com',
      phone: '+1 234-567-8903',
      address: '456 Oak Ave, Los Angeles, CA 90001',
      bloodGroup: 'A+',
      allergies: ['Latex'],
      conditions: ['Asthma'],
      lastVisit: new Date('2024-02-12'),
      status: 'recovering',
      medications: 2,
      visitCount: 15,
      complianceRate: 88,
      emergencyContact: {
        name: 'Mike Johnson',
        relationship: 'Brother',
        phone: '+1 234-567-8904',
      },
    },
    {
      id: '3',
      name: 'Robert Chen',
      age: 68,
      gender: 'Male',
      avatar: 'https://ui-avatars.com/api/?name=Robert+Chen&background=10b981&color=fff',
      email: 'rchen@example.com',
      phone: '+1 234-567-8905',
      address: '789 Pine Rd, Chicago, IL 60601',
      bloodGroup: 'B+',
      allergies: [],
      conditions: ['Heart Disease', 'Hypertension', 'Arthritis'],
      lastVisit: new Date('2024-02-08'),
      nextAppointment: new Date('2024-02-20'),
      status: 'critical',
      medications: 5,
      visitCount: 45,
      complianceRate: 78,
      emergencyContact: {
        name: 'Linda Chen',
        relationship: 'Daughter',
        phone: '+1 234-567-8906',
      },
    },
    {
      id: '4',
      name: 'Emily Davis',
      age: 28,
      gender: 'Female',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=f59e0b&color=fff',
      email: 'emily.d@example.com',
      phone: '+1 234-567-8907',
      address: '321 Elm St, Houston, TX 77001',
      bloodGroup: 'AB+',
      allergies: ['Sulfa drugs'],
      conditions: ['Anxiety'],
      lastVisit: new Date('2024-01-30'),
      status: 'stable',
      medications: 1,
      visitCount: 8,
      complianceRate: 95,
      emergencyContact: {
        name: 'Tom Davis',
        relationship: 'Father',
        phone: '+1 234-567-8908',
      },
    },
  ];

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          patient.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          patient.conditions.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = selectedStatus === 'all' || patient.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: Patient['status']) => {
    switch (status) {
      case 'stable': return 'text-status-success bg-status-success/10';
      case 'critical': return 'text-status-error bg-status-error/10';
      case 'recovering': return 'text-status-warning bg-status-warning/10';
      default: return 'text-text-secondary bg-surface-100';
    }
  };

  const viewPatientDetails = (patient: Patient) => {
    // Create detailed patient data
    const details: PatientDetails = {
      ...patient,
      medicalHistory: [
        {
          date: new Date('2024-02-10'),
          diagnosis: 'Hypertension follow-up',
          treatment: 'Medication adjustment',
          doctor: 'Dr. Smith',
        },
        {
          date: new Date('2024-01-15'),
          diagnosis: 'Diabetes checkup',
          treatment: 'Insulin dosage review',
          doctor: 'Dr. Smith',
        },
      ],
      vitalSigns: {
        date: new Date('2024-02-10'),
        bloodPressure: '130/85',
        heartRate: 72,
        temperature: 98.6,
        weight: 180,
        oxygenLevel: 98,
      },
      currentMedications: [
        {
          name: 'Lisinopril',
          dosage: '10mg',
          frequency: 'Once daily',
          startDate: new Date('2023-06-01'),
        },
        {
          name: 'Metformin',
          dosage: '500mg',
          frequency: 'Twice daily',
          startDate: new Date('2023-08-15'),
        },
      ],
    };
    setSelectedPatient(details);
  };

  const handleAddNote = (patientId: string) => {
    toast.info('Add Note', 'Opening note editor...');
  };

  const handleScheduleAppointment = (patientId: string) => {
    toast.info('Schedule', 'Opening appointment scheduler...');
  };

  const handleExportData = (patientId: string) => {
    toast.success('Export', 'Patient data exported successfully');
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
              <h1 className="text-3xl font-bold text-text-primary">My Patients</h1>
              <p className="text-text-secondary mt-1">Manage and monitor your patient records</p>
            </div>
            <Button 
              variant="primary" 
              icon={<Plus className="h-5 w-5" />}
              onClick={() => setShowAddPatient(true)}
            >
              Add Patient
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search patients by name, email, or condition..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
            </div>
            <div className="flex gap-2">
              {(['all', 'stable', 'critical', 'recovering'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all capitalize ${
                    selectedStatus === status
                      ? 'bg-brand text-brand-contrast'
                      : 'bg-surface-100 dark:bg-surface-200 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">{patients.length}</p>
                  <p className="text-sm text-text-secondary">Total Patients</p>
                </div>
                <Users className="h-8 w-8 text-brand" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">
                    {patients.filter(p => p.status === 'critical').length}
                  </p>
                  <p className="text-sm text-text-secondary">Critical</p>
                </div>
                <AlertCircle className="h-8 w-8 text-status-error" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">
                    {patients.filter(p => p.nextAppointment).length}
                  </p>
                  <p className="text-sm text-text-secondary">Scheduled</p>
                </div>
                <Calendar className="h-8 w-8 text-status-info" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-text-primary">89%</p>
                  <p className="text-sm text-text-secondary">Avg Compliance</p>
                </div>
                <TrendingUp className="h-8 w-8 text-status-success" />
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Patients Grid */}
      <div className="max-w-7xl mx-auto p-6">
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredPatients.map((patient) => (
            <motion.div key={patient.id} variants={itemVariants}>
              <Card variant="interactive" hoverable className="h-full">
                <div className="p-6">
                  {/* Patient Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={patient.avatar}
                        name={patient.name}
                        size="lg"
                      />
                      <div>
                        <h3 className="font-semibold text-text-primary">{patient.name}</h3>
                        <p className="text-sm text-text-secondary">
                          {patient.age} years • {patient.gender} • {patient.bloodGroup}
                        </p>
                        <Badge variant="primary" size="sm" className={`mt-1 ${getStatusColor(patient.status)}`}>
                          {patient.status}
                        </Badge>
                      </div>
                    </div>
                    <button className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors">
                      <MoreVertical className="h-5 w-5 text-text-secondary" />
                    </button>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Phone className="h-4 w-4" />
                      <span>{patient.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{patient.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{patient.address}</span>
                    </div>
                  </div>

                  {/* Conditions */}
                  <div className="mb-4">
                    <p className="text-xs font-medium text-text-secondary mb-2">CONDITIONS</p>
                    <div className="flex flex-wrap gap-2">
                      {patient.conditions.map((condition, index) => (
                        <Badge key={index} variant="outline" size="sm">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div className="bg-surface-50 dark:bg-surface-200 rounded-lg p-2">
                      <p className="text-lg font-semibold text-text-primary">{patient.visitCount}</p>
                      <p className="text-xs text-text-secondary">Visits</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-200 rounded-lg p-2">
                      <p className="text-lg font-semibold text-text-primary">{patient.medications}</p>
                      <p className="text-xs text-text-secondary">Meds</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-200 rounded-lg p-2">
                      <p className="text-lg font-semibold text-text-primary">{patient.complianceRate}%</p>
                      <p className="text-xs text-text-secondary">Compliance</p>
                    </div>
                  </div>

                  {/* Last Visit & Next Appointment */}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-text-secondary">Last Visit</span>
                      <span className="text-text-primary">{formatDate(patient.lastVisit)}</span>
                    </div>
                    {patient.nextAppointment && (
                      <div className="flex items-center justify-between">
                        <span className="text-text-secondary">Next Appointment</span>
                        <span className="text-text-primary font-medium">
                          {formatDate(patient.nextAppointment)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      icon={<Eye className="h-4 w-4" />}
                      onClick={() => viewPatientDetails(patient)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Calendar className="h-4 w-4" />}
                      onClick={() => handleScheduleAppointment(patient.id)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<FileText className="h-4 w-4" />}
                      onClick={() => handleAddNote(patient.id)}
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State */}
        {filteredPatients.length === 0 && (
          <Card className="text-center py-12">
            <Users className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              No patients found
            </h3>
            <p className="text-text-secondary">
              {searchQuery ? `No patients matching "${searchQuery}"` : 'Start by adding your first patient'}
            </p>
          </Card>
        )}
      </div>

      {/* Patient Details Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Avatar
                  src={selectedPatient.avatar}
                  name={selectedPatient.name}
                  size="xl"
                />
                <div>
                  <h2 className="text-2xl font-bold text-text-primary">{selectedPatient.name}</h2>
                  <p className="text-text-secondary">
                    {selectedPatient.age} years • {selectedPatient.gender} • {selectedPatient.bloodGroup}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-text-secondary" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-surface-200 dark:border-surface-700 mb-6">
              {['Overview', 'Medical History', 'Medications', 'Documents'].map((tab) => (
                <button
                  key={tab}
                  className="pb-4 px-2 font-medium text-text-secondary hover:text-text-primary transition-colors"
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Vital Signs */}
              <Card className="p-4">
                <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-brand" />
                  Latest Vital Signs
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Blood Pressure</span>
                    <span className="font-medium">{selectedPatient.vitalSigns.bloodPressure}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Heart Rate</span>
                    <span className="font-medium">{selectedPatient.vitalSigns.heartRate} bpm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Temperature</span>
                    <span className="font-medium">{selectedPatient.vitalSigns.temperature}°F</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Weight</span>
                    <span className="font-medium">{selectedPatient.vitalSigns.weight} lbs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Oxygen Level</span>
                    <span className="font-medium">{selectedPatient.vitalSigns.oxygenLevel}%</span>
                  </div>
                </div>
              </Card>

              {/* Current Medications */}
              <Card className="p-4">
                <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <Pill className="h-5 w-5 text-brand" />
                  Current Medications
                </h3>
                <div className="space-y-3">
                  {selectedPatient.currentMedications.map((med, index) => (
                    <div key={index} className="border-l-2 border-brand pl-3">
                      <p className="font-medium text-text-primary">{med.name}</p>
                      <p className="text-sm text-text-secondary">
                        {med.dosage} • {med.frequency}
                      </p>
                      <p className="text-xs text-text-tertiary">
                        Since {formatDate(med.startDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Allergies */}
              <Card className="p-4">
                <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-status-warning" />
                  Allergies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedPatient.allergies.map((allergy, index) => (
                    <Badge key={index} variant="warning">
                      {allergy}
                    </Badge>
                  ))}
                </div>
              </Card>

              {/* Emergency Contact */}
              <Card className="p-4">
                <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <Phone className="h-5 w-5 text-brand" />
                  Emergency Contact
                </h3>
                <div className="space-y-2">
                  <p className="font-medium text-text-primary">
                    {selectedPatient.emergencyContact.name}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {selectedPatient.emergencyContact.relationship}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {selectedPatient.emergencyContact.phone}
                  </p>
                </div>
              </Card>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <Button variant="primary" icon={<Edit className="h-5 w-5" />}>
                Edit Patient
              </Button>
              <Button variant="outline" icon={<FileText className="h-5 w-5" />}>
                Add Note
              </Button>
              <Button variant="outline" icon={<Calendar className="h-5 w-5" />}>
                Schedule Appointment
              </Button>
              <Button variant="outline" icon={<Download className="h-5 w-5" />}>
                Export Data
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Patient Modal */}
      {showAddPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-md w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary">Add New Patient</h2>
              <button
                onClick={() => setShowAddPatient(false)}
                className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-text-secondary" />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Full Name
                </label>
                <input type="text" className="input" placeholder="Enter patient name" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Age
                  </label>
                  <input type="number" className="input" placeholder="Age" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Gender
                  </label>
                  <select className="input">
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Email
                </label>
                <input type="email" className="input" placeholder="patient@example.com" />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Phone
                </label>
                <input type="tel" className="input" placeholder="+1 234-567-8900" />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setShowAddPatient(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setShowAddPatient(false);
                    toast.success('Patient Added', 'New patient record created successfully');
                  }}
                >
                  Add Patient
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
