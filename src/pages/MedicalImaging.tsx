import React from 'react';
import { Image, Upload, Eye, Download } from 'lucide-react';

export const MedicalImaging: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Medical Imaging Analysis</h1>
          <div className="text-center py-12">
            <Image className="h-24 w-24 text-primary-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Image Analysis</h2>
            <p className="text-gray-600 mb-6">Upload medical images for AI-assisted analysis and diagnosis</p>
            <button className="bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 inline-flex items-center">
              <Upload className="h-5 w-5 mr-2" />
              Upload Images
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};



