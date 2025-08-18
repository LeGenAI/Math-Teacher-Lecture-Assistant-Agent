import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { getDatabase, LectureMaterial } from '@/utils/database';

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

// GET - Fetch all materials with optional search and filters
export async function GET(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const { searchParams } = new URL(request.url);
    
    const query = searchParams.get('search') || '';
    const subject = searchParams.get('subject') || '';
    const gradeLevel = searchParams.get('grade_level') || '';
    const difficulty = searchParams.get('difficulty') || '';
    
    const filters = {
      subject: subject || undefined,
      grade_level: gradeLevel || undefined,
      difficulty_level: difficulty || undefined
    };

    let materials: LectureMaterial[];
    
    if (query || Object.values(filters).some(f => f)) {
      materials = await db.searchMaterials(query, filters);
    } else {
      materials = await db.getAllMaterials();
    }

    return NextResponse.json({
      success: true,
      materials,
      total: materials.length
    });
  } catch (error) {
    console.error('Materials fetch error:', error);
    return NextResponse.json({
      error: 'Failed to fetch materials',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST - Create new material
export async function POST(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const materialData = await request.json();

    // Validate required fields
    const requiredFields = ['title', 'file_name', 'file_path', 'file_size'];
    for (const field of requiredFields) {
      if (!materialData[field]) {
        return NextResponse.json({
          error: `Missing required field: ${field}`
        }, { status: 400 });
      }
    }

    // Prepare material data
    const material: Omit<LectureMaterial, 'id'> = {
      title: materialData.title,
      description: materialData.description || '',
      file_name: materialData.file_name,
      file_path: materialData.file_path,
      file_size: parseInt(materialData.file_size),
      mime_type: materialData.mime_type || 'application/pdf',
      tags: materialData.tags || [],
      subject: materialData.subject || 'Mathematics',
      grade_level: materialData.grade_level || 'Elementary',
      duration_minutes: materialData.duration_minutes ? parseInt(materialData.duration_minutes) : undefined,
      difficulty_level: materialData.difficulty_level || 'beginner',
      created_by: username
    };

    const materialId = await db.createMaterial(material);
    const createdMaterial = await db.getMaterialById(materialId);

    return NextResponse.json({
      success: true,
      material: createdMaterial,
      message: 'Material created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Material creation error:', error);
    return NextResponse.json({
      error: 'Failed to create material',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PUT - Update material
export async function PUT(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const { searchParams } = new URL(request.url);
    const materialId = searchParams.get('id');

    if (!materialId) {
      return NextResponse.json({ error: 'Material ID required' }, { status: 400 });
    }

    const updateData = await request.json();
    
    // Remove fields that shouldn't be updated directly
    const allowedUpdates = { ...updateData };
    delete allowedUpdates.id;
    delete allowedUpdates.created_by;
    delete allowedUpdates.created_at;

    // Convert numeric fields
    if (allowedUpdates.file_size) {
      allowedUpdates.file_size = parseInt(allowedUpdates.file_size);
    }
    if (allowedUpdates.duration_minutes) {
      allowedUpdates.duration_minutes = parseInt(allowedUpdates.duration_minutes);
    }

    const success = await db.updateMaterial(parseInt(materialId), allowedUpdates);

    if (!success) {
      return NextResponse.json({ error: 'Material not found or no changes made' }, { status: 404 });
    }

    const updatedMaterial = await db.getMaterialById(parseInt(materialId));

    return NextResponse.json({
      success: true,
      material: updatedMaterial,
      message: 'Material updated successfully'
    });
  } catch (error) {
    console.error('Material update error:', error);
    return NextResponse.json({
      error: 'Failed to update material',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// DELETE - Delete material
export async function DELETE(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const { searchParams } = new URL(request.url);
    const materialId = searchParams.get('id');

    if (!materialId) {
      return NextResponse.json({ error: 'Material ID required' }, { status: 400 });
    }

    const success = await db.deleteMaterial(parseInt(materialId));

    if (!success) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Material deleted successfully'
    });
  } catch (error) {
    console.error('Material deletion error:', error);
    return NextResponse.json({
      error: 'Failed to delete material',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}