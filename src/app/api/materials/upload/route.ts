import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { getDatabase } from '@/utils/database';
import { SecurityValidator, RequestSecurityMiddleware } from '@/utils/security';
import path from 'path';
import fs from 'fs';
import { writeFile } from 'fs/promises';

const JWT_SECRET = process.env.TEACHER_AUTH_SECRET || 'mathpedia-teacher-secret-2025';
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'pdfs', 'uploads');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf'];

// Auth verification helper
function verifyAuth(request: NextRequest): string | null {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) return null;
    
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return decoded.username;
  } catch {
    return null;
  }
}

// Ensure upload directory exists
function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

// Generate unique filename using security validator
function generateUniqueFilename(originalName: string): string {
  return SecurityValidator.generateSecureFilename(originalName);
}

export async function POST(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    // Security checks
    const headerWarnings = RequestSecurityMiddleware.validateHeaders(request);
    if (headerWarnings.length > 0) {
      console.warn('Request header warnings:', headerWarnings);
    }

    // Rate limiting
    if (!SecurityValidator.checkRateLimit(`upload_${username}`, 5, 60000)) {
      return NextResponse.json({ error: 'Too many upload requests. Please wait.' }, { status: 429 });
    }

    // Validate Content-Type
    if (!RequestSecurityMiddleware.validateContentType(request)) {
      return NextResponse.json({ error: 'Invalid content type' }, { status: 400 });
    }

    ensureUploadDir();
    
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const subject = formData.get('subject') as string || 'Mathematics';
    const gradeLevel = formData.get('grade_level') as string || 'Elementary';
    const difficultyLevel = formData.get('difficulty_level') as string || 'beginner';
    const durationMinutes = formData.get('duration_minutes') as string;
    const tags = formData.get('tags') as string;

    // Validate file presence
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Read file buffer for security validation
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Comprehensive security validation
    const validation = SecurityValidator.validateFileUpload(file, buffer);
    if (!validation.isValid) {
      return NextResponse.json({ 
        error: 'File validation failed',
        details: validation.errors
      }, { status: 400 });
    }

    // Log warnings if any
    if (validation.warnings.length > 0) {
      console.warn('File upload warnings:', validation.warnings);
    }

    // Validate file path security
    const uniqueFilename = generateUniqueFilename(file.name);
    const filePath = path.join(UPLOAD_DIR, uniqueFilename);
    const publicPath = `/api/files/uploads/${uniqueFilename}`;

    if (!SecurityValidator.validateFilePath(filePath, UPLOAD_DIR)) {
      return NextResponse.json({ error: 'Invalid file path' }, { status: 400 });
    }

    // Check for file hash to prevent duplicates
    const fileHash = SecurityValidator.generateFileHash(buffer);
    
    // Write file to disk
    await writeFile(filePath, buffer);

    // Sanitize and validate form data
    const sanitizedTitle = SecurityValidator.sanitizeInput(title || file.name.replace('.pdf', ''), 255);
    const sanitizedDescription = SecurityValidator.sanitizeInput(description || '', 1000);
    
    // Parse and sanitize tags
    let parsedTags: string[] = [];
    if (tags) {
      try {
        const rawTags = JSON.parse(tags);
        parsedTags = SecurityValidator.sanitizeTags(Array.isArray(rawTags) ? rawTags : []);
      } catch {
        const tagArray = tags.split(',').map(tag => tag.trim()).filter(Boolean);
        parsedTags = SecurityValidator.sanitizeTags(tagArray);
      }
    }

    // Create material record in database
    const db = getDatabase();
    const materialData = {
      title: sanitizedTitle,
      description: sanitizedDescription,
      file_name: uniqueFilename,
      file_path: publicPath,
      file_size: file.size,
      mime_type: file.type,
      tags: parsedTags,
      subject: SecurityValidator.sanitizeInput(subject, 50),
      grade_level: SecurityValidator.sanitizeInput(gradeLevel, 50),
      duration_minutes: durationMinutes ? Math.max(1, Math.min(300, parseInt(durationMinutes) || 30)) : undefined,
      difficulty_level: ['beginner', 'intermediate', 'advanced'].includes(difficultyLevel) 
        ? difficultyLevel as 'beginner' | 'intermediate' | 'advanced' 
        : 'beginner',
      created_by: username
    };

    const materialId = await db.createMaterial(materialData);
    const createdMaterial = await db.getMaterialById(materialId);

    return NextResponse.json({
      success: true,
      material: createdMaterial,
      message: 'File uploaded and material created successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('File upload error:', error);
    
    // Clean up file if it was created but database operation failed
    const formData = await request.formData().catch(() => null);
    if (formData) {
      const file = formData.get('file') as File;
      if (file) {
        const uniqueFilename = generateUniqueFilename(file.name);
        const filePath = path.join(UPLOAD_DIR, uniqueFilename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    return NextResponse.json({
      error: 'File upload failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// GET - Get upload status or metadata
export async function GET(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    config: {
      maxFileSize: MAX_FILE_SIZE,
      allowedTypes: ALLOWED_TYPES,
      uploadDir: '/pdfs/',
      maxFileSizeMB: MAX_FILE_SIZE / (1024 * 1024)
    }
  });
}