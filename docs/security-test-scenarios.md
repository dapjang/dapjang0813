# 보안 테스트 시나리오

## 테스트 환경 설정

### 1. Firebase Service Account 설정
1. Firebase 콘솔 > 프로젝트 설정 > 서비스 계정
2. "새 비공개 키 생성" 클릭
3. JSON 파일 다운로드
4. 환경 변수에 설정:
```bash
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY=your_private_key_here
```

### 2. 테스트 계정 준비
```bash
# 일반 사용자 계정
email: test@example.com
password: test123456

# Admin 계정
email: admin@example.com
password: admin123456
```

## 테스트 시나리오

### 시나리오 1: 미인증 사용자 접근 차단
**목적**: 로그인하지 않은 사용자의 admin 페이지 접근 차단

**테스트 단계**:
1. 브라우저에서 로그아웃 상태 확인
2. `http://localhost:3001/admin/apps` 직접 접근
3. 예상 결과: 홈페이지(`/`)로 리다이렉트

**검증 포인트**:
- [ ] 미인증 사용자는 admin 페이지 접근 불가
- [ ] 자동으로 홈페이지로 리다이렉트
- [ ] 콘솔에 "Admin access denied: No token" 로그 출력

### 시나리오 2: 일반 사용자 접근 차단
**목적**: admin claim이 없는 일반 사용자의 admin 페이지 접근 차단

**테스트 단계**:
1. 일반 사용자 계정으로 로그인
2. `http://localhost:3001/admin/apps` 접근
3. 예상 결과: 홈페이지(`/`)로 리다이렉트

**검증 포인트**:
- [ ] 일반 사용자는 admin 페이지 접근 불가
- [ ] 자동으로 홈페이지로 리다이렉트
- [ ] 콘솔에 "Admin access denied: No admin permission" 로그 출력

### 시나리오 3: Admin 사용자 접근 허용
**목적**: admin claim이 있는 사용자의 admin 페이지 접근 허용

**테스트 단계**:
1. Admin 계정으로 로그인
2. `http://localhost:3001/admin/apps` 접근
3. 예상 결과: 정상 접근 가능

**검증 포인트**:
- [ ] Admin 사용자는 admin 페이지 접근 가능
- [ ] 콘솔에 "Admin access granted" 로그 출력
- [ ] 관리자 기능 정상 동작

### 시나리오 4: Firestore 권한 테스트
**목적**: 일반 사용자의 데이터 쓰기 권한 차단

**테스트 단계**:
1. 일반 사용자로 로그인
2. `/apply` 페이지에서 신청서 제출 시도
3. 예상 결과: 권한 오류 발생

**검증 포인트**:
- [ ] 일반 사용자는 애플리케이션 생성 불가
- [ ] Firestore 권한 오류 발생
- [ ] 브라우저 개발자 도구에서 403 오류 확인

### 시나리오 5: Admin 사용자 Firestore 권한 테스트
**목적**: admin 사용자의 데이터 쓰기 권한 허용

**테스트 단계**:
1. Admin 계정으로 로그인
2. `/apply` 페이지에서 신청서 제출
3. 예상 결과: 정상 저장

**검증 포인트**:
- [ ] Admin 사용자는 애플리케이션 생성 가능
- [ ] Firestore에 정상 저장
- [ ] 성공 메시지 표시

## 권한 검증 방법

### 1. 브라우저 개발자 도구 확인
```javascript
// 콘솔에서 토큰 확인
firebase.auth().currentUser?.getIdToken().then(token => {
  console.log('Current token:', token);
});

// 사용자 정보 확인
firebase.auth().currentUser?.getIdTokenResult().then(result => {
  console.log('Token claims:', result.claims);
});
```

### 2. 네트워크 탭 확인
- Firestore 요청의 응답 코드 확인
- 403 오류: 권한 없음
- 200 오류: 정상 처리

### 3. 서버 로그 확인
```bash
# 개발 서버 로그에서 확인
npm run dev

# 예상 로그 메시지:
# "Admin access denied: No token"
# "Admin access denied: No admin permission"
# "Admin access granted"
```

## 문제 해결

### 1. Admin Claim이 적용되지 않는 경우
```bash
# 사용자 재로그인
firebase.auth().signOut().then(() => {
  firebase.auth().signInWithEmailAndPassword(email, password);
});

# 토큰 강제 갱신
firebase.auth().currentUser?.getIdToken(true);
```

### 2. Firestore 규칙 배포 확인
```bash
# Firebase CLI로 규칙 배포
firebase deploy --only firestore:rules
```

### 3. 환경 변수 확인
```bash
# .env.local 파일에서 확인
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY=your_private_key_here
```

## 보안 체크리스트

### 미들웨어 보안
- [ ] 미인증 사용자 접근 차단
- [ ] 일반 사용자 접근 차단
- [ ] Admin 사용자 접근 허용
- [ ] 토큰 검증 실패 시 적절한 처리

### Firestore 보안 규칙
- [ ] `/applications/*` write는 admin claim만 허용
- [ ] `/generatedOutputs/*` read는 인증자만 허용
- [ ] `/statusLogs/*` write는 admin claim만 허용
- [ ] `/users/*`는 본인만 접근 가능

### 환경 보안
- [ ] Firebase Admin SDK 환경 변수 설정
- [ ] 서비스 계정 키 보안 관리
- [ ] 운영 환경에서 HTTPS 사용
- [ ] 민감한 정보 로깅 제거 