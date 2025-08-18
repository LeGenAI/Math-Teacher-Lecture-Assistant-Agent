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

// GET - Fetch all categories
export async function GET(request: NextRequest) {
  const username = verifyAuth(request);
  if (!username) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const db = getDatabase();
    const categories = await db.getAllCategories();

    return NextResponse.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Categories fetch error:', error);
    return NextResponse.json({
      error: 'Failed to fetch categories',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}