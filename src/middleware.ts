import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // /admin/* 경로에 대한 접근 제어
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // TODO: 커스텀 클레임(admin=true) 필요 시에는 임시로 BYPASS(개발) 후 주석
    // 개발 단계에서는 임시로 모든 접근 허용
    // const token = request.cookies.get('auth-token')?.value;
    // if (!token) {
    //   return NextResponse.redirect(new URL('/', request.url));
    // }
    
    // 운영 단계에서는 아래 주석 해제
    // const user = await verifyToken(token);
    // if (!user?.admin) {
    //   return NextResponse.redirect(new URL('/', request.url));
    // }
    
    // TODO: Firebase Auth 토큰 검증 및 admin claim 확인
    // 1. Firebase Auth 토큰 추출
    // 2. 토큰 유효성 검증
    // 3. admin claim 확인
    // 4. 미인증/권한 없음 시 홈으로 리다이렉트
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
}; 