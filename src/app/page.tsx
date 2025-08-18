import React from 'react';
import Link from 'next/link';
import { BookOpen, Users, Play, ArrowRight, Shield, Zap, Heart } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">Mathpedia</span>
            </div>
            
            <Link
              href="/login"
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
            >
              <Shield className="h-4 w-4" />
              <span>Teacher Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <div className="mb-8">
            <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="h-4 w-4" />
              <span>AI-Powered Teaching Platform</span>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Transform Math Education with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              AI Assistance
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Empower your teaching with intelligent AI that generates similar problems, 
            provides step-by-step solutions, and offers personalized teaching tips 
            tailored to your curriculum.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link
              href="/login"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-8 py-4 rounded-xl flex items-center space-x-2 transition-all duration-200 transform hover:scale-105"
            >
              <Play className="h-5 w-5" />
              <span>Start Teaching</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            
            <div className="text-sm text-gray-500">
              For authorized teachers only
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 rounded-xl w-12 h-12 flex items-center justify-center mb-6">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Problem Generation</h3>
            <p className="text-gray-600 leading-relaxed">
              AI analyzes your PDF materials and generates similar problems with varying difficulty levels, 
              perfect for practice and assessment.
            </p>
          </div>
          
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-green-100 rounded-xl w-12 h-12 flex items-center justify-center mb-6">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Interactive Teaching</h3>
            <p className="text-gray-600 leading-relaxed">
              Engage your students with interactive problem-solving sessions, 
              real-time feedback, and adaptive learning experiences.
            </p>
          </div>
          
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-purple-100 rounded-xl w-12 h-12 flex items-center justify-center mb-6">
              <Heart className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Teaching Insights</h3>
            <p className="text-gray-600 leading-relaxed">
              Get personalized teaching tips, common mistake alerts, 
              and pedagogical suggestions tailored to your curriculum.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="text-3xl font-bold mb-2">18+</div>
              <div className="text-blue-100">Lecture Materials</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">AI</div>
              <div className="text-blue-100">Powered Solutions</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">∞</div>
              <div className="text-blue-100">Problem Variations</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <BookOpen className="h-6 w-6 text-blue-600" />
              <span className="text-lg font-semibold text-gray-900">Mathpedia</span>
            </div>
            
            <p className="text-gray-500 text-sm">
              © 2025 Mathpedia. Empowering educators with AI technology.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}