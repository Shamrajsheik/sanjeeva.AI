import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { 
  Heart, Mail, Lock, Eye, EyeOff, ArrowRight, 
  Sparkles, User, Stethoscope, ShieldCheck, Loader2
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoginCredentials } from '@/types';

export const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'patient' | 'doctor' | 'admin' | null>(null);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<LoginCredentials>();

  const onSubmit = async (data: LoginCredentials) => {
    setIsLoading(true);
    
    try {
      await login(data);
      toast.success('Welcome back!', 'Login successful');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Login failed', err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = (email: string, password: string, role: 'patient' | 'doctor' | 'admin') => {
    setValue('email', email);
    setValue('password', password);
    setSelectedRole(role);
    toast.info('Demo credentials filled', 'Click Sign In to continue');
  };

  const demoAccounts = [
    {
      role: 'patient' as const,
      email: 'patient@sanjeeva.ai',
      password: 'password123',
      icon: User,
      color: 'from-blue-500 to-cyan-500',
      description: 'Access patient features',
    },
    {
      role: 'doctor' as const,
      email: 'doctor@sanjeeva.ai',
      password: 'password123',
      icon: Stethoscope,
      color: 'from-green-500 to-emerald-500',
      description: 'Access doctor dashboard',
    },
    {
      role: 'admin' as const,
      email: 'admin@sanjeeva.ai',
      password: 'password123',
      icon: ShieldCheck,
      color: 'from-purple-500 to-pink-500',
      description: 'Access admin panel',
    },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-surface-50 dark:bg-surface">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, x: -50 }}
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

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-text-primary mb-2">Welcome back</h2>
            <p className="text-text-secondary">
              Don't have an account?{' '}
              <Link to="/register" className="text-brand hover:text-brand-dark transition-colors font-medium">
                Sign up free
              </Link>
            </p>
          </div>

          {/* Demo Accounts */}
          <Card variant="glass" padding="sm" className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium">Quick Demo Access</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((account) => (
                <motion.button
                  key={account.role}
                  onClick={() => quickLogin(account.email, account.password, account.role)}
                  className={`p-3 rounded-xl border-2 transition-all ${
                    selectedRole === account.role
                      ? 'border-brand bg-brand/10'
                      : 'border-surface-200 dark:border-surface-600 hover:border-brand/50'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${account.color} flex items-center justify-center mx-auto mb-2`}>
                    <account.icon className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-xs font-medium capitalize">{account.role}</p>
                </motion.button>
              ))}
            </div>
          </Card>

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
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
              <label className="block text-sm font-medium text-text-primary mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  type={showPassword ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="Enter your password"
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

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-brand focus:ring-brand" />
                <span className="text-sm text-text-secondary">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-brand hover:text-brand-dark transition-colors">
                Forgot password?
              </Link>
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
              Sign In
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs text-text-tertiary">
              By signing in, you agree to our{' '}
              <Link to="/terms" className="text-brand hover:text-brand-dark">Terms</Link>
              {' and '}
              <Link to="/privacy" className="text-brand hover:text-brand-dark">Privacy Policy</Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Panel - Visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-brand/10 via-accent/5 to-brand/10 dark:from-brand/20 dark:via-accent/10 dark:to-brand/20">
        <div className="absolute inset-0 bg-gradient-mesh opacity-30 animate-morph" />
        
        <div className="relative z-10 flex items-center justify-center p-12 w-full">
          <motion.div
            className="max-w-lg"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Badge variant="primary" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered Healthcare
            </Badge>
            
            <h3 className="text-4xl font-bold text-text-primary mb-6">
              Your Health Journey Continues Here
            </h3>
            
            <p className="text-lg text-text-secondary mb-8">
              Access personalized healthcare services, connect with top medical professionals, 
              and take control of your health with AI-powered insights.
            </p>

            <div className="space-y-4">
              {[
                { icon: ShieldCheck, text: 'Bank-level security for your health data' },
                { icon: Heart, text: 'Personalized health recommendations' },
                { icon: Stethoscope, text: 'Access to verified healthcare providers' },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="w-10 h-10 rounded-lg bg-brand/20 flex items-center justify-center flex-shrink-0">
                    <item.icon className="h-5 w-5 text-brand" />
                  </div>
                  <p className="text-text-secondary">{item.text}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <img
                    key={i}
                    src={`https://ui-avatars.com/api/?name=User${i}&background=random`}
                    alt={`User ${i}`}
                    className="w-10 h-10 rounded-full border-2 border-surface dark:border-surface-100"
                  />
                ))}
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Join 2M+ users</p>
                <p className="text-xs text-text-secondary">Trusted worldwide</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <motion.div
          className="absolute top-20 right-20 w-64 h-64 bg-brand/20 rounded-full filter blur-3xl"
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
          className="absolute bottom-20 left-20 w-96 h-96 bg-accent/20 rounded-full filter blur-3xl"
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
    </div>
  );
};

