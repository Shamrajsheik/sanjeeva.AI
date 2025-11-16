import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, Download, Eye, Calendar, Upload, Search, 
  Filter, Plus, Shield, Heart, Activity, Brain,
  FolderOpen, Clock, CheckCircle, AlertCircle, X,
  FileImage, File, Share2, Trash2, User
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import { formatDate } from '@/lib/utils';

interface HealthRecord {
  id: string;
  title: string;
  type: 'diagnosis' | 'prescription' | 'test_result' | 'vaccination' | 'imaging' | 'report';
  date: Date;
  doctor: string;
  department: string;
  fileSize?: string;
  status: 'ready' | 'processing' | 'pending';
  important?: boolean;
  attachments?: number;
}

export const HealthRecords: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'diagnosis' | 'prescription' | 'test_result' | 'vaccination' | 'imaging'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const { toast } = useToast();

  // Mock data with enhanced structure
  const records: HealthRecord[] = [
    {
      id: '1',
      title: 'Complete Blood Count (CBC)',
      type: 'test_result',
      date: new Date('2024-01-15'),
      doctor: 'Dr. Sarah Chen',
      department: 'Pathology',
      fileSize: '2.4 MB',
      status: 'ready',
      important: true,
      attachments: 3,
    },
    {
      id: '2',
      title: 'Chest X-Ray Results',
      type: 'imaging',
      date: new Date('2024-01-10'),
      doctor: 'Dr. Michael Ross',
      department: 'Radiology',
      fileSize: '15.8 MB',
      status: 'ready',
      attachments: 5,
    },
    {
      id: '3',
      title: 'Hypertension Medication',
      type: 'prescription',
      date: new Date('2024-01-08'),
      doctor: 'Dr. Emily Johnson',
      department: 'Cardiology',
      fileSize: '856 KB',
      status: 'ready',
    },
    {
      id: '4',
      title: 'COVID-19 Vaccination Certificate',
      type: 'vaccination',
      date: new Date('2023-12-20'),
      doctor: 'Dr. James Wilson',
      department: 'Immunization',
      fileSize: '1.2 MB',
      status: 'ready',
      important: true,
    },
    {
      id: '5',
      title: 'Annual Health Checkup Report',
      type: 'report',
      date: new Date('2023-12-15'),
      doctor: 'Dr. Lisa Anderson',
      department: 'General Medicine',
      fileSize: '4.5 MB',
      status: 'processing',
      attachments: 8,
    },
    {
      id: '6',
      title: 'Diabetes Diagnosis Report',
      type: 'diagnosis',
      date: new Date('2023-11-28'),
      doctor: 'Dr. Robert Martinez',
      department: 'Endocrinology',
      fileSize: '3.1 MB',
      status: 'ready',
      important: true,
    },
  ];

  const filteredRecords = records.filter(record => {
    const matchesTab = activeTab === 'all' || record.type === activeTab;
    const matchesSearch = record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          record.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          record.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getTypeIcon = (type: HealthRecord['type']) => {
    switch (type) {
      case 'diagnosis': return Heart;
      case 'prescription': return FileText;
      case 'test_result': return Activity;
      case 'vaccination': return Shield;
      case 'imaging': return FileImage;
      case 'report': return File;
      default: return FileText;
    }
  };

  const getTypeColor = (type: HealthRecord['type']) => {
    switch (type) {
      case 'diagnosis': return 'text-red-500 bg-red-50 dark:bg-red-500/10';
      case 'prescription': return 'text-blue-500 bg-blue-50 dark:bg-blue-500/10';
      case 'test_result': return 'text-green-500 bg-green-50 dark:bg-green-500/10';
      case 'vaccination': return 'text-purple-500 bg-purple-50 dark:bg-purple-500/10';
      case 'imaging': return 'text-orange-500 bg-orange-50 dark:bg-orange-500/10';
      case 'report': return 'text-gray-500 bg-gray-50 dark:bg-gray-500/10';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-500/10';
    }
  };

  const handleViewRecord = (record: HealthRecord) => {
    setSelectedRecord(record);
    toast.info('Opening record', `Loading ${record.title}...`);
  };

  const handleDownload = (record: HealthRecord) => {
    toast.success('Download started', `Downloading ${record.title}`);
  };

  const handleShare = (record: HealthRecord) => {
    toast.info('Share', 'Opening share options...');
  };

  const handleDelete = (record: HealthRecord) => {
    toast.warning('Delete', `Are you sure you want to delete ${record.title}?`);
  };

  const handleUpload = () => {
    setShowUploadModal(true);
  };

  const tabs = [
    { id: 'all', label: 'All Records', count: records.length },
    { id: 'diagnosis', label: 'Diagnosis', count: records.filter(r => r.type === 'diagnosis').length },
    { id: 'prescription', label: 'Prescriptions', count: records.filter(r => r.type === 'prescription').length },
    { id: 'test_result', label: 'Test Results', count: records.filter(r => r.type === 'test_result').length },
    { id: 'vaccination', label: 'Vaccinations', count: records.filter(r => r.type === 'vaccination').length },
    { id: 'imaging', label: 'Imaging', count: records.filter(r => r.type === 'imaging').length },
  ];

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
              <h1 className="text-3xl font-bold text-text-primary">Health Records</h1>
              <p className="text-text-secondary mt-1">Manage and access your medical documents</p>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                icon={<Upload className="h-5 w-5" />}
                onClick={handleUpload}
              >
                Upload Record
              </Button>
              <Button variant="primary" icon={<Plus className="h-5 w-5" />}>
                Request Records
              </Button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search records by title, doctor, or department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
            </div>
            <Button variant="outline" icon={<Filter className="h-5 w-5" />}>
              Filter
            </Button>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-brand text-brand-contrast'
                    : 'bg-surface-100 dark:bg-surface-200 text-text-secondary hover:text-text-primary'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-white/20">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Records Grid */}
      <div className="max-w-7xl mx-auto p-6">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredRecords.map((record) => {
            const Icon = getTypeIcon(record.type);
            const colorClass = getTypeColor(record.type);
            
            return (
              <motion.div key={record.id} variants={itemVariants}>
                <Card variant="interactive" hoverable className="h-full">
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-lg ${colorClass}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex items-center gap-2">
                        {record.important && (
                          <Badge variant="error" size="sm">
                            Important
                          </Badge>
                        )}
                        {record.status === 'processing' && (
                          <Badge variant="warning" size="sm">
                            Processing
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-semibold text-lg text-text-primary mb-2">
                      {record.title}
                    </h3>
                    
                    <div className="space-y-2 text-sm text-text-secondary">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(record.date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>{record.doctor}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FolderOpen className="h-4 w-4" />
                        <span>{record.department}</span>
                      </div>
                      {record.fileSize && (
                        <div className="flex items-center gap-2">
                          <File className="h-4 w-4" />
                          <span>{record.fileSize}</span>
                          {record.attachments && (
                            <span className="text-text-tertiary">
                              • {record.attachments} files
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-6">
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        icon={<Eye className="h-4 w-4" />}
                        onClick={() => handleViewRecord(record)}
                        disabled={record.status === 'processing'}
                      >
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<Download className="h-4 w-4" />}
                        onClick={() => handleDownload(record)}
                        disabled={record.status === 'processing'}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Share2 className="h-4 w-4" />}
                        onClick={() => handleShare(record)}
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Empty State */}
        {filteredRecords.length === 0 && (
          <Card className="text-center py-12">
            <FileText className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              No records found
            </h3>
            <p className="text-text-secondary mb-6">
              {searchQuery ? `No records matching "${searchQuery}"` : 'Start by uploading your first health record'}
            </p>
            <Button 
              variant="primary" 
              icon={<Upload className="h-5 w-5" />}
              onClick={handleUpload}
            >
              Upload Your First Record
            </Button>
          </Card>
        )}

        {/* Stats Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-text-primary">{records.length}</p>
                <p className="text-sm text-text-secondary">Total Records</p>
              </div>
              <FileText className="h-8 w-8 text-brand" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-text-primary">
                  {records.filter(r => r.important).length}
                </p>
                <p className="text-sm text-text-secondary">Important</p>
              </div>
              <AlertCircle className="h-8 w-8 text-status-warning" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-text-primary">
                  {records.filter(r => r.status === 'processing').length}
                </p>
                <p className="text-sm text-text-secondary">Processing</p>
              </div>
              <Clock className="h-8 w-8 text-status-info" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-text-primary">
                  {records.filter(r => {
                    const daysDiff = Math.floor((new Date().getTime() - r.date.getTime()) / (1000 * 60 * 60 * 24));
                    return daysDiff <= 30;
                  }).length}
                </p>
                <p className="text-sm text-text-secondary">This Month</p>
              </div>
              <Calendar className="h-8 w-8 text-status-success" />
            </div>
          </Card>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface dark:bg-surface-100 rounded-2xl p-6 max-w-md w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary">Upload Health Record</h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-surface-100 dark:hover:bg-surface-200 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-text-secondary" />
              </button>
            </div>

            <div className="border-2 border-dashed border-surface-300 dark:border-surface-600 rounded-xl p-8 text-center">
              <Upload className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
              <p className="text-text-primary font-medium mb-2">
                Drop files here or click to upload
              </p>
              <p className="text-sm text-text-secondary mb-4">
                Supports PDF, JPG, PNG up to 25MB
              </p>
              <input
                type="file"
                className="hidden"
                id="file-upload"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <label htmlFor="file-upload">
                <Button variant="primary" size="sm" as="span">
                  Choose Files
                </Button>
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setShowUploadModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setShowUploadModal(false);
                  toast.success('Upload started', 'Your files are being uploaded');
                }}
              >
                Upload
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};