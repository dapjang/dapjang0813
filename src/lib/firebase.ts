// Firebase 클라이언트 초기화
// Auth/Firestore/Storage 설정

import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Firebase 앱 초기화 (중복 방지)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Firebase 서비스 초기화
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;

// TODO: 운영용 보안규칙
// - Firestore 보안규칙: https://firebase.google.com/docs/firestore/security/get-started
// - Storage 보안규칙: https://firebase.google.com/docs/storage/security
// - 주요 규칙:
//   - applications: 읽기/쓰기 권한 (인증된 사용자)
//   - users: 본인 데이터만 접근
//   - planInputs: applications/{appId} 하위이므로 상위 권한 상속 