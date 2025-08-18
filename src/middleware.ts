import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkAdminPermission } from '@/lib/auth-utils';

export async function middleware(request: NextRequest) {
  // /admin/* 경로에 대한 접근 제어
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Firebase Auth 토큰 추출 (Authorization 헤더 또는 쿠키에서)
    const authHeader = request.headers.get('authorization');
    const authCookie = request.cookies.get('auth-token')?.value;
    
    const token = authHeader?.replace('Bearer ', '') || authCookie;
    
    if (!token) {
      // 토큰이 없으면 홈으로 리다이렉트
      console.log('Admin access denied: No token');
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    try {
      // Admin 권한 확인
      const isAdmin = await checkAdminPermission(token);
      
      if (!isAdmin) {
        // Admin 권한이 없으면 홈으로 리다이렉트
        console.log('Admin access denied: No admin permission');
        return NextResponse.redirect(new URL('/', request.url));
      }
      
      console.log('Admin access granted');
    } catch (error) {
      // 토큰 검증 실패 시 홈으로 리다이렉트
      console.error('Token verification failed:', error);
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
}; 