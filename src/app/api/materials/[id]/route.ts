import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { getDatabase } from '@/utils/database';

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

// GET - Fetch single material by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const resolvedParams = await params;
    const materialId = parseInt(resolvedParams.id);
    
    if (isNaN(materialId)) {
      return NextResponse.json({ error: 'Invalid material ID' }, { status: 400 });
    }

    const material = await db.getMaterialById(materialId);
    
    if (!material) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }

    // Increment access count
    await db.incrementAccessCount(materialId);

    return NextResponse.json({
      success: true,
      material
    });
  } catch (error) {
    console.error('Material fetch error:', error);
    return NextResponse.json({
      error: 'Failed to fetch material',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// PATCH - Partial update of material
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const resolvedParams = await params;
    const materialId = parseInt(resolvedParams.id);
    
    if (isNaN(materialId)) {
      return NextResponse.json({ error: 'Invalid material ID' }, { status: 400 });
    }

    const updateData = await request.json();
    
    // Remove fields that shouldn't be updated
    const allowedUpdates = { ...updateData };
    delete allowedUpdates.id;
    delete allowedUpdates.created_by;
    delete allowedUpdates.created_at;

    // Convert numeric fields if present
    if (allowedUpdates.file_size) {
      allowedUpdates.file_size = parseInt(allowedUpdates.file_size);
    }
    if (allowedUpdates.duration_minutes) {
      allowedUpdates.duration_minutes = parseInt(allowedUpdates.duration_minutes);
    }

    const success = await db.updateMaterial(materialId, allowedUpdates);

    if (!success) {
      return NextResponse.json({ error: 'Material not found or no changes made' }, { status: 404 });
    }

    const updatedMaterial = await db.getMaterialById(materialId);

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

// DELETE - Delete specific material
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const resolvedParams = await params;
    const materialId = parseInt(resolvedParams.id);
    
    if (isNaN(materialId)) {
      return NextResponse.json({ error: 'Invalid material ID' }, { status: 400 });
    }

    const success = await db.deleteMaterial(materialId);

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