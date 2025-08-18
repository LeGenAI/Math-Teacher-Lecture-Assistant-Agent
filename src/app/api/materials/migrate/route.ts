import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { getDatabase } from '@/utils/database';
import fs from 'fs';
import path from 'path';

const JWT_SECRET = process.env.TEACHER_AUTH_SECRET || 'mathpedia-teacher-secret-2025';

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

// POST - Migrate existing PDF files to database
export async function POST(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    
    // Read existing PDF files
    const pdfDir = path.join(process.cwd(), 'public', 'pdfs');
    
    if (!fs.existsSync(pdfDir)) {
      return NextResponse.json({ 
        error: 'PDF directory not found' 
      }, { status: 404 });
    }

    const files = fs.readdirSync(pdfDir);
    const pdfFiles = files.filter(file => 
      file.endsWith('.pdf') && 
      !file.startsWith('.') && 
      file !== 'uploads' // uploads 디렉토리 제외
    );
    
    const results = {
      processed: 0,
      created: 0,
      skipped: 0,
      errors: 0,
      details: [] as string[]
    };

    for (const file of pdfFiles) {
      try {
        results.processed++;
        
        const filePath = path.join(pdfDir, file);
        const stats = fs.statSync(filePath);
        const publicPath = `/pdfs/${file}`;
        
        // Check if already exists by file_path
        const existingMaterial = await db.getMaterialByPath(publicPath);
        if (existingMaterial) {
          results.skipped++;
          results.details.push(`Skipped: ${file} (already exists)`);
          continue;
        }
        
        // Extract metadata from filename
        const displayName = file.replace('.pdf', '').replace(/^\d+\.\s*/, '');
        let subject = 'Mathematics';
        let gradeLevel = 'Elementary';
        let tags: string[] = ['Mathematics'];
        
        // Infer subject and tags from filename
        const lowerName = displayName.toLowerCase();
        if (lowerName.includes('multiplication')) {
          tags.push('Multiplication');
        }
        if (lowerName.includes('division')) {
          tags.push('Division');
        }
        if (lowerName.includes('fraction')) {
          tags.push('Fractions');
          subject = 'Mathematics';
        }
        if (lowerName.includes('round') || lowerName.includes('place value')) {
          tags.push('Number Sense');
        }
        if (lowerName.includes('time')) {
          tags.push('Time');
        }
        if (lowerName.includes('measure') || lowerName.includes('area') || lowerName.includes('perimeter')) {
          tags.push('Geometry');
          subject = 'Mathematics';
        }
        if (lowerName.includes('graph') || lowerName.includes('plot')) {
          tags.push('Data Analysis');
        }

        // Create material
        const materialData = {
          title: displayName,
          description: `Imported from existing PDF: ${file}`,
          file_name: file,
          file_path: publicPath,
          file_size: stats.size,
          mime_type: 'application/pdf',
          tags: Array.from(new Set(tags)), // Remove duplicates
          subject,
          grade_level: gradeLevel,
          created_by: username
        };

        await db.createMaterial(materialData);
        results.created++;
        results.details.push(`Created: ${displayName}`);
        
      } catch (error) {
        results.errors++;
        results.details.push(`Error processing ${file}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        console.error(`Migration error for ${file}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Migration completed',
      results
    });

  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json({
      error: 'Migration failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// GET - Check migration status
export async function GET(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    
    // Count database materials
    const dbMaterials = await db.getAllMaterials();
    
    // Count filesystem files
    const pdfDir = path.join(process.cwd(), 'public', 'pdfs');
    let fsCount = 0;
    
    if (fs.existsSync(pdfDir)) {
      const files = fs.readdirSync(pdfDir);
      fsCount = files.filter(file => file.endsWith('.pdf')).length;
    }

    return NextResponse.json({
      success: true,
      status: {
        database_materials: dbMaterials.length,
        filesystem_pdfs: fsCount,
        migration_needed: fsCount > dbMaterials.length,
        difference: fsCount - dbMaterials.length
      }
    });

  } catch (error) {
    console.error('Migration status error:', error);
    return NextResponse.json({
      error: 'Failed to check migration status',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}