import React from 'react';
import { Heart, Users, Award, Target } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">About sanjeeva.AI</h1>
          <p className="text-lg text-gray-600 mb-8">
            sanjeeva.AI is revolutionizing healthcare by combining cutting-edge artificial intelligence 
            with compassionate care. Our platform empowers patients, doctors, and healthcare providers 
            with tools that make healthcare more accessible, efficient, and personalized.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="flex items-start space-x-4">
              <Heart className="h-8 w-8 text-primary-600 mt-1" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Our Mission</h3>
                <p className="text-gray-600">
                  To democratize healthcare access and improve health outcomes through innovative 
                  AI technology and human-centered design.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Target className="h-8 w-8 text-primary-600 mt-1" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Our Vision</h3>
                <p className="text-gray-600">
                  A world where everyone has access to personalized, preventive healthcare powered 
                  by artificial intelligence.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Users className="h-8 w-8 text-primary-600 mt-1" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Our Team</h3>
                <p className="text-gray-600">
                  A diverse group of healthcare professionals, AI researchers, and technologists 
                  working together to transform healthcare.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Award className="h-8 w-8 text-primary-600 mt-1" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Our Values</h3>
                <p className="text-gray-600">
                  Innovation, integrity, compassion, and excellence guide everything we do in our 
                  mission to improve healthcare.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};



