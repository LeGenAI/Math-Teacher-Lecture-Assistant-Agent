'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import InteractionPanel from '@/components/InteractionPanel';
import AIBook from '@/components/AIBook';
import { BookOpen, MessageCircle, Lock } from 'lucide-react';

// 상수 분리
const DEFAULT_PDF_URL = '/pdfs/multiplication.pdf';
const DEFAULT_ZOOM = 72;
const TOTAL_PAGES = 10;

function ClassroomContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfUrl, setPdfUrl] = useState(DEFAULT_PDF_URL);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);

  // 인증 확인
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify');
        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          const pdfParam = searchParams?.get('pdf');
          router.push('/login?redirect=/classroom' + (pdfParam ? `?pdf=${encodeURIComponent(pdfParam)}` : ''));
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router, searchParams]);

  // URL 파라미터에서 pdf 경로 불러오기
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const pdf = searchParams?.get('pdf');
    if (pdf) {
      setPdfUrl(pdf);
    }
  }, [searchParams, isAuthenticated]);

  // 메모이제이션된 overlayData
  const overlayData = useMemo(() => ({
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
  }), []);

  // 페이지 변경 핸들러 최적화
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= TOTAL_PAGES) {
      setCurrentPage(newPage);
    }
  };

  // 줌 변경 핸들러 최적화 (50% ~ 200%)
  const handleZoomChange = (newZoom: number) => {
    const limitedZoom = Math.min(Math.max(newZoom, 36), 144);
    setZoom(limitedZoom);
  };

  // 로딩 화면
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  // 인증되지 않은 경우 (이 시점에서는 이미 리다이렉트 되었을 것임)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Access denied. Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 md:overflow-hidden">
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
            {/* 모바일 환경에서 채팅 패널 토글 버튼 */}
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

      {/* 메인 레이아웃 */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-6">
        <div className="flex flex-col gap-2 sm:gap-6 md:h-[calc(100vh-8rem)]">
          
          {/* 데스크톱: 가로 분할 레이아웃 */}
          <div className="hidden md:flex flex-row gap-6 h-full">
            {/* PDF 영역 */}
            <div className={`${showChat ? 'w-1/2' : 'w-full'} bg-white rounded-lg shadow-sm border overflow-hidden h-full`}>
              <AIBook
                pdfUrl={pdfUrl}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                totalPages={TOTAL_PAGES}
                zoom={zoom}
                onZoomChange={handleZoomChange}
                overlayData={overlayData}
              />
            </div>

            {/* 채팅 영역 */}
            <AnimatePresence>
              {showChat && (
                <motion.div
                  key="chat-panel-desktop"
                  initial={{ x: 200, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 200, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-1/2 bg-white rounded-lg shadow-sm border h-full overflow-hidden flex flex-col"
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

          {/* 모바일 레이아웃 */}
          <div className="md:hidden flex flex-col gap-3 pb-4">
            {/* PDF 영역 */}
            <div className={`${showChat ? 'h-[70vh]' : 'h-[calc(100vh-8rem)]'} bg-white rounded-lg shadow-sm border overflow-hidden transition-all duration-300`}>
              <AIBook
                pdfUrl={pdfUrl}
                currentPage={currentPage}
                onPageChange={handlePageChange}
                totalPages={TOTAL_PAGES}
                zoom={zoom}
                onZoomChange={handleZoomChange}
                overlayData={overlayData}
              />
            </div>

            {/* 모바일 채팅 영역 */}
            <AnimatePresence>
              {showChat && (
                <motion.div
                  key="chat-panel-mobile"
                  initial={{ y: 200, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 200, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="h-[70vh] bg-white rounded-lg shadow-sm border overflow-hidden flex flex-col mb-4"
                >
                  <div className="p-3 border-b bg-gradient-to-r from-blue-50 to-blue-100 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-gray-900 flex items-center">
                      <MessageCircle className="h-4 w-4 mr-2 text-blue-600" />
                      AI Chat
                    </h2>
                    <button
                      onClick={() => setShowChat(false)}
                      className="p-1 rounded-md hover:bg-blue-200 transition-colors"
                    >
                      <span className="text-xs text-gray-500">✕</span>
                    </button>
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
    </div>
  );
}

export default function Classroom() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading classroom...</p>
        </div>
      </div>
    }>
      <ClassroomContent />
    </Suspense>
  );
}
