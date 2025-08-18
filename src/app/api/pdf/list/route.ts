import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.TEACHER_AUTH_SECRET || 'mathpedia-teacher-secret-2025';

interface PDFFile {
  id: string;
  name: string;
  displayName: string;
  path: string;
  size: number;
  lastModified: string;
}

// 인증 미들웨어
function verifyAuth(request: NextRequest): boolean {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) return false;
    
    jwt.verify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  // 인증 확인
  if (!verifyAuth(request)) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const pdfDir = path.join(process.cwd(), 'public', 'pdfs');
    const files = fs.readdirSync(pdfDir);
    
    const pdfFiles: PDFFile[] = files
      .filter(file => file.endsWith('.pdf'))
      .map((file, index) => {
        const filePath = path.join(pdfDir, file);
        const stats = fs.statSync(filePath);
        
        // 숫자로 시작하는 파일들을 우선 정렬  
        const displayName = file.replace('.pdf', '').replace(/^\d+\.\s*/, '');
        
        return {
          id: `pdf_${index + 1}`,
          name: file,
          displayName: displayName,
          path: `/pdfs/${file}`,
          size: stats.size,
          lastModified: stats.mtime.toISOString()
        };
      })
      .sort((a, b) => {
        // 숫자로 시작하는 파일들을 먼저 정렬
        const aIsNumbered = /^\d+\./.test(a.name);
        const bIsNumbered = /^\d+\./.test(b.name);
        
        if (aIsNumbered && bIsNumbered) {
          const aNum = parseInt(a.name.match(/^\d+/)![0]);
          const bNum = parseInt(b.name.match(/^\d+/)![0]);
          return aNum - bNum;
        } else if (aIsNumbered) {
          return -1;
        } else if (bIsNumbered) {
          return 1;
        } else {
          return a.name.localeCompare(b.name);
        }
      });

    return NextResponse.json({
      success: true,
      files: pdfFiles,
      total: pdfFiles.length
    });
  } catch (error) {
    console.error('PDF list error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to load PDF files' 
    }, { status: 500 });
  }
}