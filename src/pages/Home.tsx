import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Brain, Heart, Shield, Users, Zap, 
  Activity, Video, Pill, Calendar, MessageSquare,
  TrendingUp, Award, Globe, Sparkles, ChevronRight,
  Play, Star, Check
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { useTheme } from '@/contexts/ThemeContext';

export const Home: React.FC = () => {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const { theme, setTheme } = useTheme();

  const features = [
    {
      icon: Brain,
      title: 'AI Diagnostics',
      description: 'Advanced machine learning algorithms provide accurate preliminary health assessments.',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Video,
      title: 'Virtual Consultations',
      description: 'Connect with healthcare professionals through secure HD video calls.',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Shield,
      title: 'Data Security',
      description: 'Military-grade encryption protects your sensitive health information.',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: Activity,
      title: 'Real-time Monitoring',
      description: 'Track vital signs and health metrics with IoT device integration.',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: Pill,
      title: 'Smart Pharmacy',
      description: 'Automated prescription management and doorstep medicine delivery.',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      icon: Users,
      title: 'Care Network',
      description: 'Access to verified specialists and healthcare providers worldwide.',
      color: 'from-teal-500 to-green-500',
    },
  ];

  const stats = [
    { value: '2M+', label: 'Active Users' },
    { value: '50K+', label: 'Healthcare Providers' },
    { value: '150+', label: 'Countries' },
    { value: '4.9', label: 'User Rating' },
  ];

  const testimonials = [
    {
      name: 'Dr. Sarah Chen',
      role: 'Cardiologist',
      content: 'sanjeeva.AI has revolutionized how I manage patient care. The AI-assisted diagnostics save valuable time.',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen&background=14b8a6&color=fff',
      rating: 5,
    },
    {
      name: 'Michael Rodriguez',
      role: 'Patient',
      content: 'The convenience of virtual consultations and instant health insights has been life-changing.',
      avatar: 'https://ui-avatars.com/api/?name=Michael+Rodriguez&background=fb923c&color=fff',
      rating: 5,
    },
    {
      name: 'Emma Thompson',
      role: 'Healthcare Admin',
      content: 'Managing our healthcare facility has never been easier. The analytics dashboard is incredibly powerful.',
      avatar: 'https://ui-avatars.com/api/?name=Emma+Thompson&background=a855f7&color=fff',
      rating: 5,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface overflow-hidden">
      {/* Navigation Header */}
      <nav className="fixed top-0 w-full z-50 bg-surface/80 dark:bg-surface-100/80 backdrop-blur-xl border-b border-surface-200 dark:border-surface-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-accent flex items-center justify-center"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <Heart className="h-5 w-5 text-white" />
              </motion.div>
              <h1 className="font-bold text-xl gradient-text">sanjeeva.AI</h1>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-200 transition-colors"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              <Link to="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" icon={<ArrowRight className="h-4 w-4" />} iconPosition="right">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge variant="primary" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered Healthcare Platform
            </Badge>

            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">Healthcare</span>
              <br />
              <span className="text-text-primary">Reimagined for You</span>
            </h1>

            <p className="text-xl text-text-secondary max-w-3xl mx-auto mb-8">
              Experience the future of healthcare with AI-driven diagnostics, virtual consultations, 
              and personalized health management—all in one intelligent platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link to="/register">
                <Button size="xl" variant="primary" className="min-w-[200px]">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button size="xl" variant="outline" className="min-w-[200px]">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8">
              <div className="flex items-center gap-2">
                <AvatarGroup size="sm">
                  <Avatar src="https://ui-avatars.com/api/?name=User1" size="sm" />
                  <Avatar src="https://ui-avatars.com/api/?name=User2" size="sm" />
                  <Avatar src="https://ui-avatars.com/api/?name=User3" size="sm" />
                </AvatarGroup>
                <span className="text-sm text-text-secondary">2M+ active users</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-status-warning text-status-warning" />
                ))}
                <span className="text-sm text-text-secondary ml-1">4.9/5 rating</span>
              </div>
              <Badge variant="success">
                <Check className="h-3 w-3 mr-1" />
                HIPAA Compliant
              </Badge>
            </div>
          </motion.div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand/20 rounded-full filter blur-3xl animate-morph" />
        <div className="absolute bottom-0 right-10 w-96 h-96 bg-accent/20 rounded-full filter blur-3xl animate-morph" style={{ animationDelay: '4s' }} />
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-lg text-text-secondary">Everything you need for complete healthcare management</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                onHoverStart={() => setHoveredFeature(index)}
                onHoverEnd={() => setHoveredFeature(null)}
              >
                <Card
                  variant="interactive"
                  hoverable
                  className="h-full relative overflow-hidden"
                >
                  {/* Gradient Background on Hover */}
                  <motion.div
                    className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0`}
                    animate={{ opacity: hoveredFeature === index ? 0.05 : 0 }}
                    transition={{ duration: 0.3 }}
                  />

                  <div className="relative z-10">
                    <motion.div
                      className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-4`}
                      animate={{ rotate: hoveredFeature === index ? 360 : 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <feature.icon className="h-6 w-6 text-white" />
                    </motion.div>

                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-text-secondary">{feature.description}</p>

                    <motion.div
                      className="mt-4 flex items-center text-brand font-medium"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: hoveredFeature === index ? 1 : 0, x: hoveredFeature === index ? 0 : -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      Learn more
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </motion.div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-brand/5 to-accent/5">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="text-center"
              >
                <motion.div
                  className="text-4xl md:text-5xl font-bold gradient-text mb-2"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  transition={{ delay: index * 0.1, type: 'spring', stiffness: 100 }}
                  viewport={{ once: true }}
                >
                  {stat.value}
                </motion.div>
                <p className="text-text-secondary">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-4">Loved by Healthcare Professionals</h2>
            <p className="text-lg text-text-secondary">See what our users are saying</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {testimonials.map((testimonial, index) => (
              <motion.div key={index} variants={itemVariants}>
                <Card variant="glass" className="h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar src={testimonial.avatar} name={testimonial.name} size="lg" />
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-text-secondary">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-status-warning text-status-warning" />
                    ))}
                  </div>
                  <p className="text-text-secondary italic">"{testimonial.content}"</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-4">
              Ready to Transform Your Healthcare Experience?
            </h2>
            <p className="text-lg text-text-secondary mb-8">
              Join millions of users who trust sanjeeva.AI for their healthcare needs
            </p>
            <Link to="/register">
              <Button size="xl" variant="primary">
                Get Started Free
                <Zap className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-200 dark:border-surface-700 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5 text-brand" />
              <span className="font-semibold">sanjeeva.AI</span>
            </div>
            <p className="text-sm text-text-secondary">
              © 2024 sanjeeva.AI. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link to="/privacy" className="text-sm text-text-secondary hover:text-brand transition-colors">
                Privacy
              </Link>
              <Link to="/terms" className="text-sm text-text-secondary hover:text-brand transition-colors">
                Terms
              </Link>
              <Link to="/contact" className="text-sm text-text-secondary hover:text-brand transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};