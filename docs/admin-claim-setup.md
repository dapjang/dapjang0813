# Admin Claim 설정 가이드

## Firebase 콘솔에서 Admin Claim 부여

### 1. Firebase 콘솔 접속
1. [Firebase Console](https://console.firebase.google.com/) 접속
2. 프로젝트 선택

### 2. Authentication > Users 메뉴
1. 좌측 메뉴에서 "Authentication" 클릭
2. "Users" 탭 선택

### 3. 테스트 계정 생성 (필요시)
1. "Add user" 버튼 클릭
2. 이메일과 임시 비밀번호 입력
3. 계정 생성

### 4. Admin Claim 부여
1. 관리자 권한을 부여할 사용자 클릭
2. "Custom claims" 섹션에서 "Edit" 클릭
3. JSON 형식으로 다음 입력:
```json
{
  "admin": true
}
```
4. "Save" 클릭

### 5. 확인
- 사용자 목록에서 해당 사용자의 "Custom claims" 컬럼에 `{"admin":true}` 표시 확인

## 테스트 시나리오

### 일반 계정 테스트
1. 일반 사용자로 로그인 (admin claim 없음)
2. `/admin/*` 경로 접근 시도
3. **예상 결과**: 홈페이지(`/`)로 리다이렉트

### Admin 계정 테스트
1. admin claim이 부여된 사용자로 로그인
2. `/admin/*` 경로 접근
3. **예상 결과**: 정상 접근 가능

### Firestore 권한 테스트
1. 일반 사용자로 로그인
2. 애플리케이션 생성/수정 시도
3. **예상 결과**: 권한 오류 발생

## 개발 환경에서 테스트

### 1. 테스트 계정 준비
```bash
# 일반 사용자 계정
email: test@example.com
password: test123456

# Admin 계정
email: admin@example.com
password: admin123456
```

### 2. 로컬 테스트
```bash
# 개발 서버 실행
npm run dev

# 브라우저에서 테스트
# http://localhost:3001/admin/apps
```

### 3. 권한 테스트 체크리스트
- [ ] 일반 계정으로 `/admin/*` 접근 시 차단
- [ ] Admin 계정으로 `/admin/*` 접근 시 허용
- [ ] 일반 계정으로 애플리케이션 쓰기 시 권한 오류
- [ ] Admin 계정으로 애플리케이션 쓰기 시 성공

## 문제 해결

### Admin Claim이 적용되지 않는 경우
1. 사용자 재로그인 필요 (토큰 갱신)
2. Firebase 콘솔에서 claim 재설정
3. 브라우저 캐시/쿠키 삭제

### 권한 오류 발생 시
1. Firestore 규칙 배포 확인
2. 사용자 인증 상태 확인
3. 브라우저 개발자 도구에서 네트워크 탭 확인

## 운영 환경 고려사항

### 1. 보안 강화
- IP 화이트리스트 설정
- 요청 빈도 제한
- 민감한 데이터 암호화

### 2. 모니터링
- 권한 오류 로깅
- 접근 시도 모니터링
- 비정상 패턴 감지

### 3. 백업 계정
- 최소 2개 이상의 admin 계정 유지
- 계정 잠금 시 대체 계정 준비 