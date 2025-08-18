'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, ExternalLink, Download, Smartphone } from 'lucide-react';

declare global {
  interface Window {
    PDFViewerApplication?: {
      eventBus: {
        on: (event: string, callback: () => void) => void;
        off: (event: string, callback: () => void) => void;
      };
      pdfViewer: {
        currentPageNumber: number;
        pagesCount: number;
      };
    };
  }
}

interface PDFViewerProps {
  url: string;
  /** 현재 페이지 (상위에서 관리) */
  page: number;
  /** 확대/축소 레벨(기본 72 = 100%). 144면 200%, 36이면 50% 등 */
  zoom: number;
  /** 페이지 변경 이벤트 콜백 */
  onPageChange?: (newPage: number) => void;
  /** 줌 변경 이벤트 콜백 */
  onZoomChange?: (newZoom: number) => void;
}

/**
 * PDFViewer
 * - iframe 로딩 시 PDF.js 메시지 이벤트(pagechanging, scalechanging) 수신
 * - 글로벌 클릭 시 PDFViewerApplication 상태를 재확인
 * - 사용자가 브라우저 PDF 뷰어에서 수동으로 페이지/줌을 변경했을 때도 상위에 반영
 */
export default function PDFViewer({
  url,
  page,
  zoom = 72,
  onPageChange,
  onZoomChange,
}: PDFViewerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileFallback, setShowMobileFallback] = useState(false);

  // 모바일 감지
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const mobileDevices = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/;
      const isSmallScreen = window.innerWidth <= 768;
      const touchDevice = 'ontouchstart' in window;
      
      const mobile = mobileDevices.test(userAgent) || (isSmallScreen && touchDevice);
      setIsMobile(mobile);
      
      // 모바일에서 PDF iframe 로딩 실패 시 대체 UI 표시
      if (mobile) {
        setTimeout(() => {
          if (loading) {
            setShowMobileFallback(true);
            setLoading(false);
          }
        }, 5000); // 5초 후 대체 UI 표시
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [loading]);

  // PDF.js가 보낸 postMessage 이벤트를 받아 처리
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && typeof event.data === 'object') {
        // PDF.js의 메시지 처리
        // 1) 페이지 변경
        if (event.data.type === 'pagechanging') {
          const newPage = event.data.pageNumber;
          if (newPage !== page && onPageChange) {
            onPageChange(newPage);
          }
        }
        // 2) 확대/축소 (scalechanging)
        if (event.data.type === 'scalechanging') {
          const newScale = event.data.scale;
          // PDF.js에서 scale=1이면 대략 72%로 간주 (기준)
          const newZoom = Math.round(newScale * 72);
          if (newZoom !== zoom && onZoomChange) {
            onZoomChange(newZoom);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [page, zoom, onPageChange, onZoomChange]);

  // PDF 뷰어 내부 상태를 메시지로 통신 (Cross-origin 안전)
  const getCurrentViewerState = useCallback(async (iframe: HTMLIFrameElement | null) => {
    if (!iframe || !iframe.contentWindow) return;
    try {
      // Cross-origin 안전한 postMessage 통신 사용
      iframe.contentWindow.postMessage({ type: 'requestState' }, '*');
    } catch (err) {
      console.error('PDF 상태 요청 실패:', err);
    }
  }, []);

  // iframe 로드 후, PDFViewerApplication 초기화 메시지 전송
  const initializeViewer = (iframe: HTMLIFrameElement) => {
    if (iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        {
          type: 'initialize',
          enableEventListeners: true,
          scale: zoom / 72, // 현재 줌 레벨 전달 (예: 1.0 = 100%)
          page: page,      // 현재 페이지 전달
        },
        '*'
      );
    }
  };

  // zoom 값을 PDF.js용으로 변환 (72 = 100%)
  //  - 72가 100%이니, 72 * 1.5 => 108 (150%) 등으로 해석
  const zoomValue = Math.round((zoom / 100) * 100);

  // PDF URL 파라미터. 브라우저 PDF 뷰어가 지원하는 옵션
  const pdfSrc = `${url}#page=${page}&zoom=${zoomValue},${zoomValue},${zoomValue}&toolbar=0&navpanes=0&statusbar=0`;

  // 전역 클릭(좌클릭) 시 상태 체크 (onClick → PDFViewerApplication에서 업데이트?)
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      // 좌클릭(button===0)만 처리
      if (e.button === 0) {
        const iframe = document.querySelector<HTMLIFrameElement>('iframe');
        getCurrentViewerState(iframe);
      }
    };

    document.addEventListener('mousedown', handleGlobalClick);
    return () => document.removeEventListener('mousedown', handleGlobalClick);
  }, [page, zoom, getCurrentViewerState]);

  // 모바일 대체 UI 렌더링
  const renderMobileFallback = () => (
    <motion.div
      className="flex flex-col items-center justify-center h-full p-6 bg-gradient-to-br from-blue-50 to-purple-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center max-w-sm">
        <Smartphone className="w-16 h-16 mx-auto mb-4 text-blue-500" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Mobile PDF Viewer
        </h3>
        <p className="text-gray-600 mb-6 text-sm leading-relaxed">
          For the best experience, we recommend opening the PDF in your device's native PDF viewer or downloading it directly.
        </p>
        
        <div className="space-y-3">
          <button
            onClick={() => window.open(url, '_blank')}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open in New Tab</span>
          </button>
          
          <button
            onClick={() => {
              const link = document.createElement('a');
              link.href = url;
              link.download = `lecture-material-page-${page}.pdf`;
              link.click();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
          
          <button
            onClick={() => {
              setShowMobileFallback(false);
              setLoading(true);
              setError(null);
            }}
            className="w-full px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm"
          >
            Try PDF Viewer Again
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="relative w-full h-full overflow-auto">
      <AnimatePresence>
        {loading && !showMobileFallback && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-pink-500" />
              <span className="font-medium text-gray-600">Loading PDF...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 모바일 대체 UI */}
      {showMobileFallback || (isMobile && error) ? (
        renderMobileFallback()
      ) : (
        <motion.div
          key={`pdf-page-${page}-${zoom}`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full"
        >
          <iframe
            key={`${page}-${zoom}`}
            src={pdfSrc}
            className="w-full h-full border-none"
            style={{ width: '100%', height: '100%', display: 'block' }}
            onLoad={(e) => {
              setLoading(false);
              const iframe = e.currentTarget;
              initializeViewer(iframe);
              // 초기 로드 시에도 상태 확인
              setTimeout(() => getCurrentViewerState(iframe), 500);
            }}
            onError={() => {
              setLoading(false);
              if (isMobile) {
                setShowMobileFallback(true);
              } else {
                setError('PDF 로딩 실패');
              }
            }}
          />
        </motion.div>
      )}

      {/* 에러 메시지 (데스크톱용) */}
      <AnimatePresence>
        {error && !isMobile && !showMobileFallback && (
          <motion.div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-red-100 text-red-600 rounded-md shadow-md"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
