'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, GraduationCap } from 'lucide-react';

const PDFSelection = () => {
  const router = useRouter();
  const [selectedPDF, setSelectedPDF] = useState('');

  const pdfOptions = [
    { name: 'Multiplication', path: '/pdfs/multiplication.pdf', description: 'Learn basic multiplication concepts' },
    { name: 'Rounding Numbers', path: '/pdfs/round-numbers.pdf', description: 'Master the art of rounding numbers' },
    { name: 'Product', path: '/pdfs/product.pdf', description: 'Advanced multiplication techniques' }
  ];

  const handlePDFSelection = () => {
    if (selectedPDF) {
      router.push(`/classroom?pdf=${encodeURIComponent(selectedPDF)}`);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl w-full p-8"
      >
        <motion.div
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="inline-block p-3 bg-blue-100 rounded-full mb-4"
          >
            <GraduationCap className="h-8 w-8 text-blue-600" />
          </motion.div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to Math Class Assistant
          </h2>
          <p className="text-lg text-gray-600">
            Select your teaching material to begin the interactive learning experience
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-3 gap-6"
        >
          {pdfOptions.map((option) => (
            <motion.div
              key={option.path}
              variants={item}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className={`p-6 rounded-xl cursor-pointer transition-all
                ${selectedPDF === option.path 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'bg-white shadow-md hover:shadow-xl'}`}
              onClick={() => setSelectedPDF(option.path)}
            >
              <div className="flex items-center justify-between mb-4">
                <BookOpen className={`h-6 w-6 ${selectedPDF === option.path ? 'text-white' : 'text-blue-600'}`} />
                {selectedPDF === option.path && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                    className="bg-white rounded-full p-1"
                  >
                    <div className="w-2 h-2 bg-blue-600 rounded-full" />
                  </motion.div>
                )}
              </div>
              <h3 className={`text-lg font-semibold mb-2 
                ${selectedPDF === option.path ? 'text-white' : 'text-gray-900'}`}>
                {option.name}
              </h3>
              <p className={selectedPDF === option.path ? 'text-blue-100' : 'text-gray-600'}>
                {option.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 flex justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePDFSelection}
            disabled={!selectedPDF}
            className="flex items-center space-x-2 px-8 py-4 bg-blue-600 text-white rounded-full
              font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed
              hover:bg-blue-700 transition-colors"
          >
            <span>Start Class</span>
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default PDFSelection;