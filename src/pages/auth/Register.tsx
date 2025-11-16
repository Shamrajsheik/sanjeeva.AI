import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { 
  Heart, Mail, Lock, Eye, EyeOff, ArrowRight, 
  User, Phone, Sparkles, CheckCircle, AlertCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RegisterData } from '@/types';

export const Register: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'patient' | 'doctor'>('patient');
  
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterData & { confirmPassword: string }>();

  const password = watch('password');

  const onSubmit = async (data: RegisterData & { confirmPassword: string }) => {
    setIsLoading(true);
    
    try {
      const { confirmPassword, ...registerData } = data;
      await registerUser({ ...registerData, role: selectedRole });
      toast.success('Account created!', 'Welcome to sanjeeva.AI');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Registration failed', err instanceof Error ? err.message : 'Please try again');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: CheckCircle, text: 'Free 30-day trial' },
    { icon: CheckCircle, text: 'No credit card required' },
    { icon: CheckCircle, text: 'Cancel anytime' },
    { icon: CheckCircle, text: '24/7 support' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-brand/10 via-accent/5 to-brand/10 dark:from-brand/20 dark:via-accent/10 dark:to-brand/20">
        <div className="absolute inset-0 bg-gradient-mesh opacity-30 animate-morph" />
        
        <div className="relative z-10 flex items-center justify-center p-12 w-full">
          <motion.div
            className="max-w-lg"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="primary" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              Join 2M+ Users
            </Badge>
            
            <h3 className="text-4xl font-bold text-text-primary mb-6">
              Start Your Health Journey Today
            </h3>
            
            <p className="text-lg text-text-secondary mb-8">
              Get instant access to AI-powered diagnostics, connect with healthcare providers, 
              and take control of your health with personalized insights.
            </p>

            <div className="space-y-3 mb-12">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <feature.icon className="h-5 w-5 text-status-success" />
                  <span className="text-text-secondary">{feature.text}</span>
                </motion.div>
              ))}
            </div>

            <Card variant="glass" padding="md">
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <img
                      key={i}
                      src={`https://ui-avatars.com/api/?name=Doctor${i}&background=14b8a6&color=fff`}
                      alt={`Doctor ${i}`}
                      className="w-10 h-10 rounded-full border-2 border-surface dark:border-surface-100"
                    />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">50,000+ Healthcare Providers</p>
                  <p className="text-xs text-text-secondary">Ready to help you</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <motion.div
          className="absolute top-20 left-20 w-64 h-64 bg-brand/20 rounded-full filter blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-20 right-20 w-96 h-96 bg-accent/20 rounded-full filter blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
        />
      </div>

      {/* Right Panel - Registration Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-surface-50 dark:bg-surface">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 mb-8">
            <motion.div
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand to-accent flex items-center justify-center"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Heart className="h-6 w-6 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold gradient-text">sanjeeva.AI</h1>
          </Link>

          <div className="mb-6">
            <h2 className="text-3xl font-bold text-text-primary mb-2">Create your account</h2>
            <p className="text-text-secondary">
              Already have an account?{' '}
              <Link to="/login" className="text-brand hover:text-brand-dark transition-colors font-medium">
                Sign in
              </Link>
            </p>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-primary mb-2">
              I am a...
            </label>
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                onClick={() => setSelectedRole('patient')}
                className={`p-3 rounded-xl border-2 transition-all ${
                  selectedRole === 'patient'
                    ? 'border-brand bg-brand/10'
                    : 'border-surface-200 dark:border-surface-600 hover:border-brand/50'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <User className="h-5 w-5 mx-auto mb-1 text-brand" />
                <p className="text-sm font-medium">Patient</p>
                <p className="text-xs text-text-secondary">Personal health management</p>
              </motion.button>
              
              <motion.button
                type="button"
                onClick={() => setSelectedRole('doctor')}
                className={`p-3 rounded-xl border-2 transition-all ${
                  selectedRole === 'doctor'
                    ? 'border-brand bg-brand/10'
                    : 'border-surface-200 dark:border-surface-600 hover:border-brand/50'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Heart className="h-5 w-5 mx-auto mb-1 text-brand" />
                <p className="text-sm font-medium">Healthcare Provider</p>
                <p className="text-xs text-text-secondary">Professional account</p>
              </motion.button>
            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Full Name
              </label>
              <div className="relative">
                <input
                  {...register('name', { required: 'Name is required' })}
                  type="text"
                  className="input pl-10"
                  placeholder="Enter your full name"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
              </div>
              {errors.name && (
                <motion.p
                  className="mt-1 text-sm text-status-error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.name.message}
                </motion.p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  type="email"
                  className="input pl-10"
                  placeholder="Enter your email"
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
              </div>
              {errors.email && (
                <motion.p
                  className="mt-1 text-sm text-status-error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.email.message}
                </motion.p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <input
                  {...register('phone')}
                  type="tel"
                  className="input pl-10"
                  placeholder="Enter your phone number"
                />
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters',
                    },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Password must contain uppercase, lowercase, and number',
                    },
                  })}
                  type={showPassword ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="Create a strong password"
                />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <motion.p
                  className="mt-1 text-sm text-status-error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.password.message}
                </motion.p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: value => value === password || 'Passwords do not match',
                  })}
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="Confirm your password"
                />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-tertiary" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <motion.p
                  className="mt-1 text-sm text-status-error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.confirmPassword.message}
                </motion.p>
              )}
            </div>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="terms"
                required
                className="mt-1 rounded text-brand focus:ring-brand"
              />
              <label htmlFor="terms" className="text-sm text-text-secondary">
                I agree to the{' '}
                <Link to="/terms" className="text-brand hover:text-brand-dark">Terms of Service</Link>
                {' and '}
                <Link to="/privacy" className="text-brand hover:text-brand-dark">Privacy Policy</Link>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              loading={isLoading}
              icon={!isLoading && <ArrowRight className="h-5 w-5" />}
              iconPosition="right"
            >
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-text-tertiary">
              Protected by enterprise-grade security
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
