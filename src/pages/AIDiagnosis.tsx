import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Send, AlertCircle, CheckCircle, Upload, 
  Camera, X, Loader2, FileText, Star, Calendar,
  ChevronRight, Info, Shield, Activity, Stethoscope,
  User, ArrowRight, Image as ImageIcon, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface DiagnosisResult {
  conditions: Array<{
    name: string;
    confidence: number;
    description: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
    icd10Code?: string;
  }>;
  symptoms: string[];
  recommendations: string[];
  specialists: Array<{
    type: string;
    reason: string;
    urgency: 'routine' | 'soon' | 'urgent';
  }>;
  tests: string[];
  followUp: string;
  disclaimer: string;
}

interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  analysis?: string;
}

export const AIDiagnosis: React.FC = () => {
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [currentStep, setCurrentStep] = useState<'input' | 'processing' | 'results'>('input');
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>('');
  const [duration, setDuration] = useState<string>('');
  const [severity, setSeverity] = useState<number>(5);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  const bodyParts = [
    { id: 'head', label: 'Head', icon: Brain },
    { id: 'chest', label: 'Chest', icon: Activity },
    { id: 'abdomen', label: 'Abdomen', icon: Shield },
    { id: 'limbs', label: 'Limbs', icon: User },
    { id: 'skin', label: 'Skin', icon: FileText },
    { id: 'other', label: 'Other', icon: Stethoscope }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: UploadedImage[] = [];
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newImages.push({
            id: Math.random().toString(36).substr(2, 9),
            file,
            preview: e.target?.result as string
          });
          setUploadedImages(prev => [...prev, ...newImages]);
        };
        reader.readAsDataURL(file);
      } else {
        toast.error('Invalid File', 'Please upload only image files');
      }
    });
  };

  const removeImage = (id: string) => {
    setUploadedImages(prev => prev.filter(img => img.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!symptoms.trim() && uploadedImages.length === 0) {
      toast.error('Input Required', 'Please describe symptoms or upload images');
      return;
    }

    setLoading(true);
    setCurrentStep('processing');
    
    // Prepare data for Gemini AI
    const requestData = {
      symptoms,
      bodyPart: selectedBodyPart,
      duration,
      severity,
      images: uploadedImages.map(img => ({
        name: img.file.name,
        type: img.file.type,
        size: img.file.size
      })),
      patientId: user?.id,
      timestamp: new Date().toISOString()
    };

    try {
      // Simulate Gemini AI API call
      // In production, send to actual Gemini AI endpoint
      console.log('Sending to Gemini AI:', requestData);
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock enhanced diagnosis result
      const mockDiagnosis: DiagnosisResult = {
        conditions: [
          {
            name: 'Upper Respiratory Infection',
            confidence: 78,
            description: 'Viral infection affecting the upper respiratory tract',
            severity: 'low',
            icd10Code: 'J06.9'
          },
          {
            name: 'Seasonal Allergies',
            confidence: 65,
            description: 'Allergic reaction to environmental allergens',
            severity: 'low',
            icd10Code: 'J30.2'
          },
          {
            name: 'Sinusitis',
            confidence: 45,
            description: 'Inflammation of the sinus cavities',
            severity: 'moderate',
            icd10Code: 'J32.9'
          }
        ],
        symptoms: [
          'Runny nose',
          'Mild fever',
          'Fatigue',
          'Nasal congestion',
          'Throat irritation'
        ],
        recommendations: [
          'Rest and stay hydrated - drink at least 8 glasses of water daily',
          'Use over-the-counter decongestants as directed',
          'Consider saline nasal rinses for congestion relief',
          'Monitor temperature - seek care if fever exceeds 103°F',
          'Avoid smoking and secondhand smoke exposure'
        ],
        specialists: [
          {
            type: 'Primary Care Physician',
            reason: 'Initial evaluation and treatment',
            urgency: 'routine'
          },
          {
            type: 'ENT Specialist',
            reason: 'If symptoms persist beyond 10 days',
            urgency: 'soon'
          }
        ],
        tests: [
          'Complete Blood Count (CBC)',
          'Throat culture if symptoms worsen',
          'Allergy testing if seasonal pattern observed'
        ],
        followUp: 'Schedule a follow-up if symptoms worsen or persist beyond 7-10 days',
        disclaimer: 'This AI-powered assessment is for informational purposes only and does not replace professional medical advice.'
      };

      setDiagnosis(mockDiagnosis);
      setCurrentStep('results');
      setLoading(false);
      
      // Log for analytics
      console.log('Diagnosis complete:', mockDiagnosis);
      
    } catch (error) {
      console.error('Diagnosis failed:', error);
      toast.error('Analysis Failed', 'Unable to process your request. Please try again.');
      setLoading(false);
      setCurrentStep('input');
    }
  };

  const bookAppointment = (specialistType: string) => {
    navigate('/appointments', { 
      state: { 
        preSelectedSpecialty: specialistType,
        fromDiagnosis: true 
      } 
    });
  };

  const resetDiagnosis = () => {
    setDiagnosis(null);
    setSymptoms('');
    setUploadedImages([]);
    setSelectedBodyPart('');
    setDuration('');
    setSeverity(5);
    setCurrentStep('input');
  };

  const getSeverityColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50 dark:bg-green-500/10';
      case 'moderate': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10';
      case 'high': return 'text-orange-600 bg-orange-50 dark:bg-orange-500/10';
      case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-500/10';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-500/10';
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'urgent': return 'error';
      case 'soon': return 'warning';
      default: return 'primary';
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Brain className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">AI Health Assistant</h1>
              <p className="text-purple-100 mt-1">Powered by Gemini AI for accurate health insights</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {/* Input Step */}
          {currentStep === 'input' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card>
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  {/* Body Part Selection */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-3">
                      Where are you experiencing symptoms?
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                      {bodyParts.map((part) => {
                        const Icon = part.icon;
                        return (
                          <button
                            key={part.id}
                            type="button"
                            onClick={() => setSelectedBodyPart(part.id)}
                            className={`p-3 rounded-xl border-2 transition-all ${
                              selectedBodyPart === part.id
                                ? 'border-brand bg-brand/10'
                                : 'border-surface-200 dark:border-surface-700 hover:border-brand/50'
                            }`}
                          >
                            <Icon className="h-5 w-5 text-text-secondary mx-auto mb-1" />
                            <p className="text-xs font-medium text-text-primary">{part.label}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Symptoms Description */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Describe your symptoms in detail
                    </label>
                    <textarea
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      rows={4}
                      className="input"
                      placeholder="Example: I have a persistent headache on the right side of my head, along with sensitivity to light..."
                    />
                  </div>

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Upload images (optional)
                    </label>
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          icon={<Upload className="h-5 w-5" />}
                        >
                          Upload Images
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          icon={<Camera className="h-5 w-5" />}
                        >
                          Take Photo
                        </Button>
                      </div>
                      
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleImageUpload}
                      />

                      {/* Image Previews */}
                      {uploadedImages.length > 0 && (
                        <div className="grid grid-cols-3 gap-3">
                          {uploadedImages.map((image) => (
                            <div key={image.id} className="relative group">
                              <img
                                src={image.preview}
                                alt="Upload"
                                className="w-full h-24 object-cover rounded-lg"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(image.id)}
                                className="absolute top-1 right-1 p-1 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="h-4 w-4 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Duration and Severity */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        How long have you had these symptoms?
                      </label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="input"
                      >
                        <option value="">Select duration</option>
                        <option value="today">Today</option>
                        <option value="1-3days">1-3 days</option>
                        <option value="4-7days">4-7 days</option>
                        <option value="1-2weeks">1-2 weeks</option>
                        <option value="2-4weeks">2-4 weeks</option>
                        <option value="month+">More than a month</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Pain/Discomfort Level (1-10)
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={severity}
                          onChange={(e) => setSeverity(Number(e.target.value))}
                          className="flex-1"
                        />
                        <span className="w-8 text-center font-bold text-text-primary">
                          {severity}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      fullWidth
                      disabled={loading || (!symptoms.trim() && uploadedImages.length === 0)}
                      icon={<Sparkles className="h-5 w-5" />}
                    >
                      Analyze with AI
                    </Button>
                  </div>

                  {/* Disclaimer */}
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-500/10 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                      <div className="text-sm text-text-secondary">
                        <p className="font-medium text-text-primary mb-1">Important Notice</p>
                        <p>This AI assessment is for informational purposes only and does not replace professional medical advice. Always consult with a healthcare provider for accurate diagnosis and treatment.</p>
                      </div>
                    </div>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}

          {/* Processing Step */}
          {currentStep === 'processing' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-20"
            >
              <Card className="max-w-md mx-auto p-8">
                <Loader2 className="h-16 w-16 text-brand animate-spin mx-auto mb-4" />
                <h2 className="text-xl font-bold text-text-primary mb-2">
                  Analyzing Your Symptoms
                </h2>
                <p className="text-text-secondary mb-4">
                  Our AI is processing your information...
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Symptoms analyzed
                  </div>
                  {uploadedImages.length > 0 && (
                    <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing images...
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Consulting medical database...
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Results Step */}
          {currentStep === 'results' && diagnosis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Conditions */}
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-bold text-text-primary mb-4">
                    Possible Conditions
                  </h2>
                  <div className="space-y-4">
                    {diagnosis.conditions.map((condition, index) => (
                      <div key={index} className="border-l-4 border-brand pl-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-text-primary">
                              {condition.name}
                            </h3>
                            <p className="text-sm text-text-secondary mt-1">
                              {condition.description}
                            </p>
                            {condition.icd10Code && (
                              <p className="text-xs text-text-tertiary mt-1">
                                ICD-10: {condition.icd10Code}
                              </p>
                            )}
                          </div>
                          <div className="text-right ml-4">
                            <div className="text-2xl font-bold text-text-primary">
                              {condition.confidence}%
                            </div>
                            <Badge 
                              variant={condition.severity === 'low' ? 'success' : 
                                      condition.severity === 'moderate' ? 'warning' : 'error'}
                              size="sm"
                            >
                              {condition.severity}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Recommendations */}
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-bold text-text-primary mb-4">
                    Recommended Actions
                  </h2>
                  <div className="space-y-3">
                    {diagnosis.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                        <p className="text-text-primary">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Specialists */}
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-bold text-text-primary mb-4">
                    Recommended Specialists
                  </h2>
                  <div className="space-y-3">
                    {diagnosis.specialists.map((specialist, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-200 rounded-lg">
                        <div>
                          <p className="font-medium text-text-primary">
                            {specialist.type}
                          </p>
                          <p className="text-sm text-text-secondary">
                            {specialist.reason}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getUrgencyBadge(specialist.urgency) as any} size="sm">
                            {specialist.urgency}
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => bookAppointment(specialist.type)}
                            icon={<Calendar className="h-4 w-4" />}
                          >
                            Book
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Tests */}
              {diagnosis.tests.length > 0 && (
                <Card>
                  <div className="p-6">
                    <h2 className="text-xl font-bold text-text-primary mb-4">
                      Recommended Tests
                    </h2>
                    <ul className="space-y-2">
                      {diagnosis.tests.map((test, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-text-tertiary" />
                          <span className="text-text-primary">{test}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/appointments')}
                  icon={<Calendar className="h-5 w-5" />}
                >
                  Book Appointment
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={resetDiagnosis}
                  icon={<ArrowRight className="h-5 w-5" />}
                >
                  New Analysis
                </Button>
              </div>

              {/* Disclaimer */}
              <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-500/10">
                <div className="p-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-text-primary mb-2">Medical Disclaimer</h3>
                      <p className="text-sm text-text-secondary">
                        {diagnosis.disclaimer}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};



