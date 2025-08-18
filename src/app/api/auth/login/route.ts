import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const TEACHER_USERNAME = process.env.TEACHER_USERNAME || 'teacher';
const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD || 'math2025!';
const JWT_SECRET = process.env.TEACHER_AUTH_SECRET || 'mathpedia-teacher-secret-2025';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    // 간단한 인증 검증
    if (username === TEACHER_USERNAME && password === TEACHER_PASSWORD) {
      // JWT 토큰 생성
      const token = jwt.sign(
        { 
          username: TEACHER_USERNAME,
          role: 'teacher',
          iat: Math.floor(Date.now() / 1000)
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      // HTTP-only 쿠키로 토큰 설정
      const response = NextResponse.json({ 
        success: true, 
        message: 'Login successful',
        user: { username: TEACHER_USERNAME, role: 'teacher' }
      });

      response.cookies.set('auth-token', token, {
        httpOnly: true,
        path: '/',
        maxAge: 86400,
        sameSite: 'strict'
      });
      
      return response;
    } else {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid username or password' 
      }, { status: 401 });
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}