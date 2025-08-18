import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.TEACHER_AUTH_SECRET || 'mathpedia-teacher-secret-2025';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json({ 
        success: false, 
        error: 'No authentication token' 
      }, { status: 401 });
    }

    // JWT 토큰 검증
    const decoded = jwt.verify(token, JWT_SECRET) as { username: string; role: string };
    
    return NextResponse.json({ 
      success: true, 
      user: { 
        username: decoded.username, 
        role: decoded.role 
      }
    });
  } catch (error) {
    console.error('Token verification error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Invalid or expired token' 
    }, { status: 401 });
  }
}