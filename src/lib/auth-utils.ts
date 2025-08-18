import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, cert } from 'firebase-admin/app';

// Firebase Admin SDK 초기화
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

/**
 * Firebase Auth 토큰 검증
 */
export async function verifyAuthToken(token: string) {
  try {
    const decodedToken = await getAuth().verifyIdToken(token);
    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      admin: decodedToken.admin === true,
      emailVerified: decodedToken.email_verified,
    };
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * Admin 권한 확인
 */
export async function checkAdminPermission(token: string) {
  const user = await verifyAuthToken(token);
  return user?.admin === true;
}

/**
 * 사용자 정보 조회
 */
export async function getUserInfo(uid: string) {
  try {
    const userRecord = await getAuth().getUser(uid);
    return {
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName,
      customClaims: userRecord.customClaims,
      admin: userRecord.customClaims?.admin === true,
    };
  } catch (error) {
    console.error('User info retrieval failed:', error);
    return null;
  }
}

/**
 * Admin Claim 설정 (운영 환경에서만 사용)
 */
export async function setAdminClaim(uid: string, isAdmin: boolean) {
  try {
    await getAuth().setCustomUserClaims(uid, { admin: isAdmin });
    return true;
  } catch (error) {
    console.error('Admin claim setting failed:', error);
    return false;
  }
} 