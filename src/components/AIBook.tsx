'use client';

// React hooks removed as not used
import { motion } from 'framer-motion';
import PDFViewer from './PDFViewer';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface OverlayItem {
  id: string;
  x: number;
  y: number;
  type: string;
  context: string;
}

interface AIBookProps {
  pdfUrl: string;
  currentPage: number;
  onPageChange: (newPage: number) => void;
  totalPages: number;
  zoom: number;
  onZoomChange: (newZoom: number) => void;
  overlayData: {
    [key: number]: OverlayItem[];
  };
}

export default function AIBook({
  pdfUrl,
  currentPage,
  onPageChange,
  totalPages,
  zoom,
  onZoomChange,
  overlayData: _overlayData,
}: AIBookProps) {
  console.log('Overlay data received:', _overlayData);
  // 페이지 이동 핸들러 (중복 제거를 위해 직접 onPageChange 사용)
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      onPageChange(newPage);
    }
  };

  // 버튼 모션
  const buttonVariants = {
    hover: { scale: 1.07 },
    tap: { scale: 0.95 },
  };

  return (
    <div className="relative h-full flex flex-col bg-gradient-to-br from-blue-50 to-sky-50">
      {/* 상단 화려한 바 */}
      <motion.div
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        className="relative z-10 h-16 flex items-center justify-between px-6
                  bg-gradient-to-r from-blue-600 to-indigo-600
                  shadow-lg shadow-blue-100"
      >
        {/* 왼쪽 타이틀 */}
        <motion.div
          className="text-2xl font-bold text-white drop-shadow-md"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          AI Book
        </motion.div>

        {/* 가운데: Zoom Slider */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <span className="text-white font-medium drop-shadow-sm">
            Zoom:
          </span>
          <input
            type="range"
            min={36}
            max={144}
            step={7}
            value={zoom}
            onChange={(e) => {
              const newZoom = parseInt(e.target.value);
              onZoomChange(newZoom);
            }}
            className="
              w-36 h-2 bg-white/30 rounded-full appearance-none cursor-pointer
              accent-blue-300
              hover:accent-blue-400
            "
          />
          <span className="text-white font-medium drop-shadow-sm w-12 text-right">
            {Math.round(zoom * (100/72))}%
          </span>
        </motion.div>

        {/* 오른쪽: Prev / Page / Next */}
        <motion.div
          className="flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
            <Button
              variant="secondary"
              size="sm"
              className="!bg-white/20 !text-white !border-none hover:!bg-white/30"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Prev
            </Button>
          </motion.div>
          <div className="text-white font-semibold drop-shadow-sm min-w-[80px] text-center">
            {currentPage} / {totalPages}
          </div>
          <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
            <Button
              variant="secondary"
              size="sm"
              className="!bg-white/20 !text-white !border-none hover:!bg-white/30"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* PDF 뷰어 (전체 영역 사용, 스크롤) */}
      <div className="flex-1 p-4">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="h-full rounded-xl shadow-md bg-white flex items-center justify-center overflow-hidden"
        >
          <PDFViewer 
            url={pdfUrl} 
            page={currentPage} 
            zoom={zoom} 
            onPageChange={onPageChange}
            onZoomChange={onZoomChange}
          />
        </motion.div>
      </div>
    </div>
  );
}
