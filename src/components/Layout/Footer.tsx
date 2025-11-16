import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Activity className="h-8 w-8 text-primary-400" />
              <span className="font-bold text-xl">sanjeeva.AI</span>
            </div>
            <p className="text-gray-400 mb-4">
              Revolutionizing healthcare with AI-powered diagnosis and personalized care.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-400 hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="text-gray-400 hover:text-white">
                  Find Doctors
                </Link>
              </li>
              <li>
                <Link to="/hospitals" className="text-gray-400 hover:text-white">
                  Hospitals
                </Link>
              </li>
              <li>
                <Link to="/emergency" className="text-gray-400 hover:text-white">
                  Emergency
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Services</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/ai-diagnosis" className="text-gray-400 hover:text-white">
                  AI Diagnosis
                </Link>
              </li>
              <li>
                <Link to="/consultations" className="text-gray-400 hover:text-white">
                  Video Consultation
                </Link>
              </li>
              <li>
                <Link to="/pharmacy" className="text-gray-400 hover:text-white">
                  Pharmacy
                </Link>
              </li>
              <li>
                <Link to="/health-records" className="text-gray-400 hover:text-white">
                  Health Records
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2">
                <Mail className="h-5 w-5 text-primary-400" />
                <span className="text-gray-400">support@sanjeeva.ai</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-5 w-5 text-primary-400" />
                <span className="text-gray-400">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="h-5 w-5 text-primary-400 mt-1" />
                <span className="text-gray-400">
                  123 Healthcare Blvd<br />
                  Medical City, MC 12345
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>&copy; 2024 sanjeeva.AI. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
            <Link to="/cookies" className="hover:text-white">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};



