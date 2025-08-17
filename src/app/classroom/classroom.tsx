// Classroom.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import InteractionPanel from '@/components/InteractionPanel';
import AIBook from '@/components/AIBook';
import { BookOpen, MessageCircle } from 'lucide-react';

export default function Classroom() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showChat, setShowChat] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfUrl, setPdfUrl] = useState('/pdfs/multiplication.pdf');
  const [zoom, setZoom] = useState(72);

  // 예시로 totalPages를 10으로 설정
  const totalPages = 10;

  // 추가: 클릭 시마다 강제 업데이트할 trigger
  const [forceRefresh, setForceRefresh] = useState(0);

  useEffect(() => {
    const pdf = searchParams.get('pdf');
    if (pdf) {
      setPdfUrl(pdf);
    }
  }, [searchParams]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleZoomChange = (newZoom: number) => {
    // 줌 범위 제한 (50% ~ 200% → 36 ~ 144)
    const limitedZoom = Math.min(Math.max(newZoom, 36), 144);
    setZoom(limitedZoom);
  };

  // 1) Classroom 레벨에서 전역 클릭 감지
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      // 좌클릭만 처리
      if (e.button === 0) {
        // forceRefresh를 1 증가 → AIBook에 변화를 알림
        setForceRefresh((prev) => prev + 1);
      }
    };
    document.addEventListener('mousedown', handleGlobalClick);
    return () => document.removeEventListener('mousedown', handleGlobalClick);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 상단 네비게이션 */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div
              className="flex items-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => router.push('/')}
            >
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
                AI Textbook Assistant
              </span>
            </div>
            <button
              className="md:hidden p-2 rounded-md hover:bg-gray-100"
              onClick={() => setShowChat((prev) => !prev)}
            >
              <MessageCircle
                className={`h-6 w-6 ${showChat ? 'text-blue-600' : 'text-gray-600'}`}
              />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-8rem)]">
          {/* 왼쪽 PDF 영역 */}
          <div
            className={`${showChat ? 'md:w-1/2' : 'w-full'}
                        bg-white rounded-lg shadow-sm border overflow-hidden h-full`}
          >
            <AIBook
              pdfUrl={pdfUrl}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              totalPages={totalPages}
              zoom={zoom}
              onZoomChange={handleZoomChange}
              // 2) forceRefresh를 AIBook에 전달
              forceRefresh={forceRefresh}
              overlayData={{
                1: [
                  {
                    id: 'mult-1',
                    x: 100,
                    y: 200,
                    type: 'problem',
                    context: 'Basic Multiplication Concept',
                  },
                  {
                    id: 'mult-2',
                    x: 300,
                    y: 400,
                    type: 'concept',
                    context: 'Commutative Property of Multiplication',
                  },
                ],
              }}
            />
          </div>

          {/* 오른쪽 채팅 영역 */}
          <AnimatePresence>
            {showChat && (
              <motion.div
                key="chat-panel"
                initial={{ x: 200, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 200, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="md:w-1/2 bg-white rounded-lg shadow-sm border h-full overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-blue-100">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <MessageCircle className="h-5 w-5 mr-2 text-blue-600" />
                    AI Chat Assistant
                  </h2>
                </div>
                <div className="flex-1 overflow-auto">
                  <InteractionPanel />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
