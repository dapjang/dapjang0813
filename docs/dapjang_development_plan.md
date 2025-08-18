# 답장 플랫폼 재개발 설계서

## 1. 프로젝트 개요

### 1.1 프로젝트명
답장 플랫폼 재개발 (AI 기반 자동 기획서 및 마케팅 자동화 플랫폼)

### 1.2 목표
- AI를 활용한 자동화된 기획서 생성
- 마케팅 전략 및 콘텐츠 자동화
- 고객 맞춤형 출력물 제공

### 1.3 핵심 워크플로
신청 → 출력물 선택 → 기획입력 → 1차기획물(DRAFT) → 승인(APPROVED) → 배포(PUBLISHED)

## 2. MVP 출력물 (5종)

### 2.1 브랜딩 자료
- 10장 PPT 구성
- 표지부터 참고링크까지 완전한 브랜딩 가이드

### 2.2 홈페이지
- 3단계 구성: 기본형/일반형/고급형
- 반응형 웹 디자인

### 2.3 사업기획서
- 표준화된 사업 계획서 템플릿
- 시장 분석 및 전략 수립

### 2.4 홍보기획서
- 마케팅 전략 및 캠페인 기획
- 채널별 전략 수립

### 2.5 보고서
- 성과 분석 및 리포팅
- 데이터 시각화

## 3. 기술 아키텍처

### 3.1 프론트엔드
- **Framework**: React (Next.js)
- **Styling**: TailwindCSS
- **State Management**: React Context 또는 Zustand

### 3.2 백엔드
- **Platform**: Firebase
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **Functions**: Cloud Functions
- **Hosting**: Firebase Hosting
- **Storage**: Firebase Storage

### 3.3 배포
- **CI/CD**: GitHub Actions
- **Hosting**: Firebase Hosting

### 3.4 문서 생성
- **PPT 생성**: python-pptx 또는 Google Slides API
- **PDF 생성**: jsPDF 또는 Puppeteer

## 4. 사용자 역할 체계

### 4.1 본사(HQ)
- 전체 플랫폼 관리
- 센터 및 에이전트 관리
- 시스템 설정 및 모니터링

### 4.2 센터 관리자(Admin)
- 센터별 사용자 관리
- 센터 내 프로젝트 관리
- 승인 권한 (고객 위임 시)

### 4.3 에이전트(Agent)
- 고객 담당
- 기획 입력 및 관리
- 고객과의 소통

### 4.4 고객(Customer)
- 최종 승인권자
- 기획 내용 검토 및 승인
- 출력물 확인

## 5. 데이터 모델 (Firestore)

### 5.1 centers (센터 마스터)
```javascript
{
  id: string,
  name: string,
  address: string,
  contact: string,
  adminId: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 5.2 agents (에이전트 정보)
```javascript
{
  id: string,
  centerId: string,
  name: string,
  email: string,
  phone: string,
  role: 'agent',
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 5.3 applications (신청 정보)
```javascript
{
  id: string,
  centerId: string,
  agentId: string,
  customerId: string,
  outputType: 'branding' | 'website' | 'bizplan' | 'marketing' | 'report',
  status: 'draft' | 'approved' | 'published',
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 5.4 users (사용자 프로필)
```javascript
{
  id: string,
  email: string,
  name: string,
  role: 'hq' | 'admin' | 'agent' | 'customer',
  centerId: string, // HQ는 null
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 5.5 planInputs (기획 입력 데이터)
```javascript
{
  id: string,
  applicationId: string,
  data: object, // JSON 스키마에 따른 데이터
  version: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 5.6 generatedOutputs (생성된 결과물)
```javascript
{
  id: string,
  applicationId: string,
  outputType: string,
  fileUrl: string,
  metadata: object,
  status: 'draft' | 'approved' | 'published',
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## 6. 보안 설계

### 6.1 읽기 권한
- **HQ**: 모든 데이터 접근 가능
- **Admin**: 센터 내 데이터만 접근
- **Agent**: 담당 고객 데이터만 접근
- **Customer**: 본인 데이터만 접근

### 6.2 쓰기 권한
- **고객 승인 우선**: 고객이 최종 승인권자
- **위임 시 관리자 승인**: 고객이 승인을 위임한 경우
- **민감 정보**: HQ/Admin만 수정 가능

### 6.3 데이터 보호
- 개인정보 암호화
- 접근 로그 기록
- 정기적인 보안 감사

## 7. 입력폼 설계

### 7.1 신청 입력폼
- **기본 정보**: 고객명, 연락처, 회사명
- **센터 선택**: 드롭다운으로 센터 선택
- **출력물 선택**: 5종 중 선택
- **약관 동의**: 개인정보 처리방침, 이용약관

### 7.2 기획 입력폼
- **사업 개요**: 사업명, 사업 분야, 주요 제품/서비스
- **제품 설명**: 제품 특징, 장점, 차별화 요소
- **마케팅 정보**: 타겟 고객, 경쟁사, 시장 상황
- **목표 성과**: 매출 목표, 고객 수, 브랜드 인지도

## 8. AI 생성 프로세스

### 8.1 데이터 수집
- 사용자 입력 데이터 수집
- 기존 템플릿 및 참고 자료 분석

### 8.2 AI 분석
- **요약**: 핵심 내용 추출 및 요약
- **키워드**: 주요 키워드 및 태그 생성
- **톤**: 브랜드 톤앤매너 분석
- **시장분석**: 경쟁사 및 시장 동향 분석

### 8.3 정규화 및 매핑
- 입력 데이터를 JSON 스키마에 맞게 정규화
- 템플릿 매핑 및 구조화

### 8.4 검증 및 생성
- 데이터 검증 및 완성도 확인
- DRAFT 버전 생성

### 8.5 부분 재생성
- 사용자 요청에 따른 특정 섹션 재생성
- 반복 개선 프로세스

## 9. 출력물 템플릿

### 9.1 브랜딩 자료 (10장 PPT)
1. **표지**: 브랜드명, 슬로건
2. **브랜드 스토리**: 브랜드 철학 및 비전
3. **브랜드 가치**: 핵심 가치 및 미션
4. **브랜드 톤**: 톤앤매너 가이드
5. **컬러 팔레트**: 메인 컬러 및 보조 컬러
6. **타이포그래피**: 폰트 가이드
7. **로고 가이드**: 로고 사용법 및 규칙
8. **브랜드 요소**: 아이콘, 패턴, 이미지
9. **적용 사례**: 실제 적용 예시
10. **참고링크**: 추가 자료 및 리소스

### 9.2 홈페이지 (3단계)
- **기본형**: 1-3페이지, 핵심 정보만
- **일반형**: 5-7페이지, 상세 정보 포함
- **고급형**: 10페이지 이상, 고급 기능 포함

### 9.3 기획서/보고서
- 표준화된 구조 및 레이아웃
- 데이터 시각화 및 차트
- 실행 계획 및 일정

## 10. 개발 일정 (4주 스프린트)

### Week 1: 입력폼·권한·데이터 모델
- **목표**: 기본 인프라 구축
- **주요 작업**:
  - Firebase 프로젝트 설정
  - 사용자 인증 시스템 구축
  - 데이터 모델 설계 및 구현
  - 기본 입력폼 개발
  - 권한 관리 시스템 구축

### Week 2: 1차 기획물 생성·검증·리뷰 UI
- **목표**: AI 생성 파이프라인 구축
- **주요 작업**:
  - AI 분석 엔진 개발
  - 데이터 정규화 및 매핑
  - DRAFT 생성 시스템
  - 검증 및 리뷰 UI 개발
  - 부분 재생성 기능

### Week 3: 브랜딩 PPT 자동화 + 홈페이지 기본형
- **목표**: 첫 번째 출력물 완성
- **주요 작업**:
  - PPT 자동 생성 시스템
  - 브랜딩 템플릿 구현
  - 홈페이지 기본형 개발
  - 반응형 디자인 적용
  - 파일 업로드/다운로드

### Week 4: 사업/홍보/보고 출력폼 + 배포 파이프라인
- **목표**: 전체 시스템 완성
- **주요 작업**:
  - 나머지 출력물 템플릿 구현
  - 승인 워크플로우 완성
  - 배포 시스템 구축
  - GitHub Actions CI/CD
  - 최종 테스트 및 최적화

## 11. 성공 지표

### 11.1 기술적 지표
- **성능**: 페이지 로딩 시간 < 3초
- **가용성**: 99.9% 이상
- **보안**: 보안 취약점 0개

### 11.2 비즈니스 지표
- **사용자 만족도**: 4.5/5.0 이상
- **생성 품질**: 90% 이상 승인율
- **처리 시간**: 24시간 이내 완료

### 11.3 운영 지표
- **시스템 안정성**: 월간 다운타임 < 1시간
- **사용자 증가**: 월 20% 이상
- **출력물 품질**: 고객 피드백 4.0/5.0 이상

## 12. 위험 요소 및 대응 방안

### 12.1 기술적 위험
- **AI 모델 성능**: 백업 모델 및 수동 검증 시스템
- **시스템 확장성**: 클라우드 자동 스케일링
- **데이터 보안**: 다중 보안 레이어 및 정기 감사

### 12.2 비즈니스 위험
- **사용자 채택**: 단계적 롤아웃 및 피드백 수집
- **경쟁사 대응**: 지속적인 기능 개선
- **규제 변화**: 유연한 시스템 설계

## 13. 향후 확장 계획

### 13.1 기능 확장
- **다국어 지원**: 영어, 중국어 등
- **모바일 앱**: iOS/Android 앱 개발
- **API 제공**: 외부 시스템 연동

### 13.2 출력물 확장
- **동영상 콘텐츠**: 브랜드 영상 자동 생성
- **소셜미디어**: SNS 콘텐츠 자동 생성
- **광고물**: 디지털/프린트 광고물

### 13.3 AI 고도화
- **개인화**: 사용자별 맞춤 추천
- **예측 분석**: 시장 트렌드 예측
- **자동 최적화**: 성과 기반 자동 개선

---

**작성일**: 2024년 12월
**버전**: v1.0
**작성자**: 답장 플랫폼 개발팀 