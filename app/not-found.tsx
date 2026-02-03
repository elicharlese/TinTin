'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, Search, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="relative mx-auto w-24 h-24 mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <AlertCircle className="h-16 w-16 text-purple-500" />
            </motion.div>
          </div>
          
          <h1 className="text-6xl font-bold text-slate-800 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-slate-800 mb-2">Page Not Found</h2>
          <p className="text-slate-600 mb-8">
            Oops! The page you're looking for doesn't exist or might have been moved.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              className="bg-purple-600 hover:bg-purple-700 text-white px-6"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6"
              onClick={() => window.location.href = '/'}
            >
              <Home className="h-4 w-4 mr-2" />
              Home Page
            </Button>
          </div>
          
          <div className="mt-8 p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-500 mb-3">
              Still having trouble? Try:
            </p>
            <div className="flex flex-col gap-2 text-sm text-left">
              <div className="flex items-center">
                <RefreshCw className="h-4 w-4 text-purple-500 mr-2" />
                <span>Checking the URL for typos</span>
              </div>
              <div className="flex items-center">
                <Search className="h-4 w-4 text-purple-500 mr-2" />
                <span>Searching for what you need</span>
              </div>
              <div className="flex items-center">
                <AlertCircle className="h-4 w-4 text-purple-500 mr-2" />
                <span>Contacting support if the problem persists</span>
              </div>
            </div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-6 text-center text-sm text-slate-500"
        >
          © 2024 TinTin - Smart Financial Tracker
        </motion.div>
      </div>
    </div>
  );
}