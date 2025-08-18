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

// 미리 정의된 숫자로 시작하는 PDF 파일들의 메타데이터
const predefinedPDFs = [
  {
    filename: "1. Using Place Value to Round Numbers to the Nearest 10 or 100.pdf",
    title: "Using Place Value to Round Numbers to the Nearest 10 or 100",
    description: "Learn place value concepts and rounding strategies for numbers",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "beginner" as const,
    duration_minutes: 45,
    tags: ["Mathematics", "Number Sense", "Place Value", "Rounding"]
  },
  {
    filename: "2. Add and subtract within 1000 fluently.pdf", 
    title: "Add and subtract within 1000 fluently",
    description: "Master addition and subtraction skills with numbers up to 1000",
    subject: "Mathematics",
    grade_level: "Elementary", 
    difficulty_level: "intermediate" as const,
    duration_minutes: 50,
    tags: ["Mathematics", "Addition", "Subtraction", "Number Operations"]
  },
  {
    filename: "3. Understand Multiplication as Repeated Groups.pdf",
    title: "Understand Multiplication as Repeated Groups", 
    description: "Introduction to multiplication concept through grouping",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "beginner" as const,
    duration_minutes: 40,
    tags: ["Mathematics", "Multiplication", "Repeated Addition", "Groups"]
  },
  {
    filename: "4. Multiply one-digit numbers by multiples of 10.pdf",
    title: "Multiply one-digit numbers by multiples of 10",
    description: "Learn multiplication patterns with multiples of 10",
    subject: "Mathematics", 
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 35,
    tags: ["Mathematics", "Multiplication", "Patterns", "Multiples of 10"]
  },
  {
    filename: "5. Understand division as equal sharing or partitioning  .pdf",
    title: "Understand division as equal sharing or partitioning",
    description: "Introduction to division through sharing and partitioning concepts",
    subject: "Mathematics",
    grade_level: "Elementary", 
    difficulty_level: "beginner" as const,
    duration_minutes: 45,
    tags: ["Mathematics", "Division", "Equal Sharing", "Partitioning"]
  },
  {
    filename: "6. Find unknown numbers in m ultiplication and division equations .pdf", 
    title: "Find unknown numbers in multiplication and division equations",
    description: "Solve for missing numbers in multiplication and division",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const, 
    duration_minutes: 40,
    tags: ["Mathematics", "Multiplication", "Division", "Problem Solving"]
  },
  {
    filename: "7. Apply properties of operations for multiplication.pdf",
    title: "Apply properties of operations for multiplication",
    description: "Learn commutative, associative, and distributive properties",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 50,
    tags: ["Mathematics", "Multiplication", "Properties", "Operations"]
  },
  {
    filename: "8. Multiply and Divide Fluently   within 100.pdf",
    title: "Multiply and Divide Fluently within 100", 
    description: "Build fluency in multiplication and division facts within 100",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 45,
    tags: ["Mathematics", "Multiplication", "Division", "Fluency"]
  },
  {
    filename: "10. Identify and explain arithmetic patterns.pdf",
    title: "Identify and explain arithmetic patterns",
    description: "Recognize and explain patterns in arithmetic sequences",
    subject: "Mathematics", 
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 40,
    tags: ["Mathematics", "Patterns", "Arithmetic", "Sequences"]
  },
  {
    filename: "11. Understand and Represent Fractions on a Number Line(수정).pdf",
    title: "Understand and Represent Fractions on a Number Line",
    description: "Learn to place and represent fractions on number lines",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 50, 
    tags: ["Mathematics", "Fractions", "Number Line", "Representation"]
  },
  {
    filename: "13. Tell Time and Solve Time-Related Problems.pdf",
    title: "Tell Time and Solve Time-Related Problems",
    description: "Master time-telling skills and solve time word problems",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "beginner" as const,
    duration_minutes: 45,
    tags: ["Mathematics", "Time", "Clock", "Problem Solving"]
  },
  {
    filename: "14. Measure Liquid Volumes and Object Masses.pdf", 
    title: "Measure Liquid Volumes and Object Masses",
    description: "Learn measurement concepts for volume and mass",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 50,
    tags: ["Mathematics", "Measurement", "Volume", "Mass"]
  },
  {
    filename: "15. Create and Interpret Graphs and Line Plots.pdf",
    title: "Create and Interpret Graphs and Line Plots", 
    description: "Build skills in creating and reading various types of graphs",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 55,
    tags: ["Mathematics", "Data Analysis", "Graphs", "Statistics"]
  },
  {
    filename: "16. Recognize area as an attribute of plane figures.pdf",
    title: "Recognize area as an attribute of plane figures",
    description: "Introduction to area concept and measurement",
    subject: "Mathematics",
    grade_level: "Elementary", 
    difficulty_level: "intermediate" as const,
    duration_minutes: 45,
    tags: ["Mathematics", "Geometry", "Area", "Plane Figures"]
  },
  {
    filename: "18. Solve Problems Involving Perimeters of Shapes.pdf",
    title: "Solve Problems Involving Perimeters of Shapes",
    description: "Calculate and solve problems related to perimeter",
    subject: "Mathematics",
    grade_level: "Elementary",
    difficulty_level: "intermediate" as const,
    duration_minutes: 40,
    tags: ["Mathematics", "Geometry", "Perimeter", "Problem Solving"]
  }
];

// POST - Seed database with predefined numbered PDF files
export async function POST(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const pdfDir = path.join(process.cwd(), 'public', 'pdfs');
    
    const results = {
      processed: 0,
      created: 0,
      skipped: 0,
      errors: 0,
      details: [] as string[]
    };

    for (const pdfMeta of predefinedPDFs) {
      try {
        results.processed++;
        
        const filePath = path.join(pdfDir, pdfMeta.filename);
        const publicPath = `/pdfs/${pdfMeta.filename}`;
        
        // Check if file exists on filesystem
        if (!fs.existsSync(filePath)) {
          results.errors++;
          results.details.push(`Error: File not found - ${pdfMeta.filename}`);
          continue;
        }
        
        // Check if already exists in database
        const existingMaterial = await db.getMaterialByPath(publicPath);
        if (existingMaterial) {
          results.skipped++;
          results.details.push(`Skipped: ${pdfMeta.title} (already exists)`);
          continue;
        }
        
        // Get file stats
        const stats = fs.statSync(filePath);
        
        // Create material with predefined metadata
        const materialData = {
          title: pdfMeta.title,
          description: pdfMeta.description,
          file_name: pdfMeta.filename,
          file_path: publicPath,
          file_size: stats.size,
          mime_type: 'application/pdf',
          tags: pdfMeta.tags,
          subject: pdfMeta.subject,
          grade_level: pdfMeta.grade_level,
          difficulty_level: pdfMeta.difficulty_level,
          duration_minutes: pdfMeta.duration_minutes,
          created_by: username
        };

        await db.createMaterial(materialData);
        results.created++;
        results.details.push(`Created: ${pdfMeta.title}`);
        
      } catch (error) {
        results.errors++;
        results.details.push(`Error processing ${pdfMeta.filename}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        console.error(`Seed error for ${pdfMeta.filename}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeding completed',
      results
    });

  } catch (error) {
    console.error('Database seeding error:', error);
    return NextResponse.json({
      error: 'Database seeding failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// GET - Check what numbered PDFs are available for seeding
export async function GET(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const pdfDir = path.join(process.cwd(), 'public', 'pdfs');
    
    const available = [];
    const inDatabase = [];
    
    for (const pdfMeta of predefinedPDFs) {
      const filePath = path.join(pdfDir, pdfMeta.filename);
      const publicPath = `/pdfs/${pdfMeta.filename}`;
      
      const fileExists = fs.existsSync(filePath);
      const inDb = await db.getMaterialByPath(publicPath);
      
      if (fileExists && !inDb) {
        available.push(pdfMeta.title);
      } else if (inDb) {
        inDatabase.push(pdfMeta.title);
      }
    }

    return NextResponse.json({
      success: true,
      status: {
        available_for_seeding: available.length,
        already_in_database: inDatabase.length,
        total_predefined: predefinedPDFs.length,
        available_files: available,
        database_files: inDatabase
      }
    });

  } catch (error) {
    console.error('Seed status error:', error);
    return NextResponse.json({
      error: 'Failed to check seed status',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}