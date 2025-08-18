# 답장 플랫폼 재개발 설계 (MVP v1) — **풀버전**

> 원칙: **단순·모듈화·문서우선**, 고객 주도 승인, AI 보조 생성, 템플릿 일관성

---

## 0) 개요·목표·범위

* **목표**: 신청 → **출력물 유형 선택** → 기획정보 입력 → 1차 기획물(DRAFT) → 승인(APPROVED) → 배포(PUBLISHED)
* **운영 전제**: 전국 운영(권역 필드 없음), 조직: **본사(HQ) / 센터 관리자(Admin) / 에이전트(Agent) / 고객(Customer)**
* **MVP 포함**: 신청·기획 입력폼, 권한·보안, 1차 기획물 생성, **MVP 5종 출력폼(브랜딩/홈페이지/사업기획서/홍보기획서/보고서)**, PPT/HTML 자동 생성, 배포
* **제외(추가 예정)**: 결제/정산, 통계 대시보드, 외부 CRM 연동, 다국어 전체 로컬라이즈, 복잡 권한 위임 자동화

---

## 1) 출력물 유형 선택(첫 화면)

**고객이 가장 먼저 원하는 결과물을 선택** → 해당 유형의 **맞춤 입력폼** 로드 → AI 분석·매핑 규칙 분기

* 기본 제공 유형: 브랜딩 자료 / 홈페이지 제작 / 사업기획서 / 홍보기획서 / 보고서 / 번역(영·일·중)

---

## 2) 사용자 역할·권한 요약

| 액션            | HQ    | 센터 관리자 | 에이전트   | 고객             |
| ------------- | ----- | ------ | ------ | -------------- |
| 본인/소속 건 조회    | O(전체) | O(센터)  | O(담당)  | O(본인)          |
| 기획 입력/수정      | O     | O      | O(담당)  | O(본인)          |
| 1차 기획물 생성     | O     | O      | O      | O(자동 생성 결과 열람) |
| 승인(APPROVED)  | O     | O      | 옵션(정책) | **O(원칙)**      |
| 배포(PUBLISHED) | O     | O      | X      | X              |
| 코멘트/멘션        | O     | O      | O      | O              |

> 예외: 고객 **미응답/위임** 시 관리자 승인 가능(`delegated=true`, `timeoutAt` 경과, 모든 변경 로그 기록)

---

## 3) 워크플로(간소화)

```
DRAFT(작성·수정·검토) → APPROVED(승인/스냅샷 고정) → PUBLISHED(배포)
```

* 버튼: **승인**, **배포**, (필요 시) **DRAFT로 되돌리기**
* 승인 조건: 필수 항목 충족 + 스키마 검증 통과 + 누락 0

---

## 4) 아키텍처

* **프런트**: React(Next.js) + TailwindCSS
* **백엔드**: Firebase(Auth, Firestore, (옵션) Cloud Functions, Hosting, Storage)
* **배포**: GitHub Actions → Firebase Hosting (프리뷰 채널 → 프로덕션)
* **문서/PPT**: python-pptx or Google Slides API, HTML 템플릿 빌더

---

## 5) 데이터 모델(Firestore)

### 컬렉션

* `centers` — 센터 마스터 `{code,name,phone?,isActive,stats{},createdAt,updatedAt}`
* `agents` — 센터 소속 에이전트 `{centerId, name, email?, phone?, isActive, createdAt, updatedAt}`
* `applications` — 신청 `{centerId, agentId?, applicant{ name, phone, email?, businessName?, memo? }, status, search{phoneDigits,emailLower}, createdBy, createdAt, updatedAt}`
* `users` — 프로필 `{displayName,emailLower,role(hq|admin|agent|customer),centerId?,status,lastLoginAt,createdAt,updatedAt}`
* **하위** `applications/{appId}/planInputs` — 기획 입력 `{basic{overview,productText}, media{productImages[],logoUrl?}, uploads[], marketing{audience,channels[]}, goals{expectedOutcome}, notes{customerRequests}, analysis{extractedFields,confidence}, createdAt,updatedAt}`
* **하위** `applications/{appId}/generatedOutputs` — 생성물 `{formType, formVersion, templateVersion, status, payload, files[], aiMeta, version, createdAt, updatedAt}`
* **보조** `comments`, `revisions`, `activity` (각 문서/하위에 구성)

### 인덱스(예시)

* `applications`: `(centerId, createdAt desc)`, `(agentId, createdAt desc)`, `(status, createdAt desc)`, `search.phoneDigits`, `search.emailLower`

---

## 6) 보안 설계(요약)

* 읽기: `hq` 전체 / `admin`(centerId 일치) / `agent`(담당) / `customer`(본인 appId)
* 쓰기:

  * `planInputs`: 고객·담당 에이전트·센터 관리자 허용(소속 검사)
  * 상태 전환: 고객 승인 우선, `delegated=true`+`timeoutAt<now` 시 관리자 승인 허용
  * 민감 필드(예산 등): `hq|admin`만 수정 가능
* 공통: 서버 타임스탬프 강제, 파일 업로드 확장자/용량 제한, Storage 규칙 분리

---

## 7) 입력폼 설계

### A) 신청 입력폼(고객 친화 라벨)

| 구분 | 필드      | 타입       | 필수 | 비고                                |
| -- | ------- | -------- | -- | --------------------------------- |
| 기본 | 이름      | text     | 예  | 2\~30자                            |
| 기본 | 연락처     | tel      | 예  | 숫자 10\~11자리 저장(검색용 `phoneDigits`) |
| 기본 | 이메일     | email    | 선택 | `emailLower` 파생                   |
| 기본 | 센터 선택   | select   | 예  | 활성 센터만                            |
| 약관 | 개인정보 동의 | checkbox | 예  | 필수                                |
| 기타 | 메모      | textarea | 선택 | 500자                              |

### B) 기획 입력폼(유형 선택 후 맞춤 노출)

| 구분  | 필드            | 타입            | 필수 | 설명       |
| --- | ------------- | ------------- | -- | -------- |
| 기본  | 사업 개요         | textarea      | 예  | 핵심 목적·내용 |
| 기본  | 제품·서비스 설명     | text + image  | 예  | 텍스트+이미지  |
| 자료  | 기존 기획서 업로드    | file(doc,pdf) | 선택 |          |
| 자료  | 레퍼런스 이미지      | image         | 선택 |          |
| 마케팅 | 목표 고객층        | text          | 예  |          |
| 마케팅 | 주요 홍보 채널      | multi-select  | 선택 |          |
| 목표  | **원하는 기대 성과** | textarea      | 예  |          |
| 브랜드 | 로고 업로드        | image         | 선택 |          |
| 기타  | **고객 요청 사항**  | textarea      | 선택 |          |

업로드 제한: 확장자(이미지 jpg/png/webp, 문서 pdf/docx), 용량(개별 ≤10MB, 총 ≤50MB)

---

## 8) 1차 기획물(AI) 생성·검토

1. 수집: 신청+기획 입력+업로드
2. AI 분석: 요약/키워드/톤/경쟁·시장 요약
3. 정규화: 표준 키(`brand.name`,`goal.primary` 등)로 맵핑
4. **스키마 검증**: 필수/형식 검사(통과 실패 시 승인 불가)
5. DRAFT 편집: 역할별 수정(고객 우선), 코멘트, 잠금/충돌 처리
6. **부분 재생성** 지원: 섹션 단위 AI 재작성

---

## 9) 출력폼(템플릿) 설계 — **MVP 5종**

### 9-1) 브랜딩 자료

| 필드      | 타입       | 필수 | 설명        |
| ------- | -------- | -- | --------- |
| 브랜드명    | text     | 예  |           |
| 로고      | image    | 선택 |           |
| 슬로건     | text     | 예  | 없으면 AI 생성 |
| 브랜드 스토리 | textarea | 예  | 개요 기반 재작성 |
| 메인 컬러   | color    | 예  |           |
| 보조 컬러   | color    | 선택 |           |
| 폰트      | text     | 선택 |           |
| 참고 이미지  | image    | 선택 |           |

### 9-2) 홈페이지(기본/일반/고급)

| 필드        | 타입                   | 필수 | 설명       |
| --------- | -------------------- | -- | -------- |
| 유형        | select               | 예  | 기본/일반/고급 |
| 사이트명      | text                 | 예  |          |
| 도메인       | text                 | 선택 |          |
| 메인 카피     | text                 | 예  |          |
| 소개 문구     | textarea             | 예  |          |
| 메인 이미지    | image                | 예  |          |
| 서비스/제품 목록 | repeater(text+image) | 예  |          |
| 연락처       | text                 | 예  |          |
| SNS 링크    | url                  | 선택 |          |

### 9-3) 사업기획서 / 9-4) 홍보기획서 / 9-5) 보고서

(각각 표 형태로 필드·타입·필수 정의 — 위 요건 반영)

---

## 10) AI 매핑 규칙(요약)

**우선순위**: 입력값 ▶ 1차 기획물 값 ▶ AI 생성

* 브랜딩: 슬로건·스토리 보완, 팔레트는 입력 없으면 이미지 추출
* 홈페이지: 카피/소개 보정, 목록 부족 시 키워드 보완
* 사업/홍보/보고: 분석·전략·요약 자동 생성(입력 미존재 시)

---

## 11) 결과물 템플릿 구조(시각)

* 공통: **배경 이미지를 저채도로**, 텍스트 오버레이(대비 자동), 한글 맞춤법 교정 후 삽입
* 폰트: Pretendard/Noto Sans KR, 제목/본문 계층 기준치 정의
* 섹션별 레이아웃: 앞서 정의한 유형별 구조 고정

---

## 12) PPT 자동 생성(브랜딩 우선)

* 템플릿 `branding_template.pptx` + 자리표시자(JSON 스키마)
* 배치 로직: 길이별 폰트 스케일, 색 대비 체크, 키워드 칩
* 파이프라인: python-pptx **또는** Google Slides API → PPT/PDF 동시 출력
* 버전·메타 기록: `{templateVersion, aiCoverage, approvedBy}`

---

## 13) 홈페이지 자동 생성(HTML 템플릿)

* 템플릿 3종(기본/일반/고급) + **플레이스홀더**(`{{brand_name}}`,`{{hero_headline}}`,`{{#features}}...`)
* payload JSON 매핑 → 정적 산출물 빌드(zip) → Hosting 배포(프리뷰→승인→라이브)
* 체크리스트: 필수 플레이스홀더 누락 없음, 맞춤법 교정 적용, 이미지 WebP 1200px↑

---

## 14) 로깅·이력·알림

* `revisions`: 버전/변경자/diff
* `comments`: 코멘트/멘션/선택 경로
* `activity`: 상태 전이/승인/배포 로그
* 알림: 상태 전환, 멘션, 잠금 만료, 승인 요청 → 고객/담당/센터/HQ 푸시/메일

---

## 15) 검증·품질·리스크

* JSON Schema 검증 실패 시 승인 비활성화
* AI 생성 필드 표식: `aiGenerated`, `confidence`, `needsReview`
* 보안: 파일 스캔, 확장자/용량 제한, PII 최소화
* 예외: 고객 미응답 **7영업일** → `delegated=true` 후 관리자 승인 가능(로그 필수)

---

## 16) DoD(완료 기준)

* 필수 입력 채움 + 스키마 통과 + 시각 템플릿 적용
* 승인 스냅샷 기록 + 파일 산출물(PPT/PDF/HTML) 저장
* 검색 키(`phoneDigits`,`emailLower`) 생성, 인덱스 반영

---

## 17) 초기 스프린트 제안(예)

* W1: 입력폼·권한·데이터 모델
* W2: 1차 기획물 생성·검증·리뷰 UI
* W3: 브랜딩 PPT 자동화 + 홈페이지 기본형 템플릿
* W4: 사업/홍보/보고 출력폼 + 배포 파이프라인 고도화

---

## 부록) 샘플 JSON (홈페이지 payload)

```json
{
  "brand_name": "타피네헤어",
  "hero_headline": "예약이 쉬워지는 동네 살롱",
  "hero_sub": "컷·염색 패키지, 첫 방문 20%",
  "logo_url": "https://.../logo.png",
  "hero_image": "https://.../hero.jpg",
  "features": [
    {"title": "빠른 예약", "desc": "카카오채널 연동 1분 예약"},
    {"title": "합리적 가격", "desc": "투명한 패키지 요금"}
  ],
  "cta_text": "지금 예약하기",
  "contact_phone": "010-1234-5678"
}
```

---

## 부록 H) 브랜딩 PPT 템플릿 스키마 v1

> 목적: 디자이너 없이 **템플릿+자리표시자+데이터**로 일관된 브랜딩 기획서(PPT/PDF)를 자동 생성

### H-1. 슬라이드 구성(기본 10장)

1. **표지**: `brand_name`, `slogan`, `logo_url`
2. **브랜드 스토리**: `story_text`, `story_image`
3. **핵심 가치(Values)**: `values[]` 3\~6개
4. **톤앤매너**: `tone_keywords[]` 3\~8개, `tone_sentence?`
5. **컬러 팔레트**: `palette.primary`, `palette.secondary?`, `palette.accent?`, `palette.bg_soft?`
6. **폰트 가이드**: `fonts.heading`, `fonts.body`
7. **무드보드**: `mood_images[]` 3\~9개
8. **활용 예시(Use Cases)**: `use_cases[]` (title, image)
9. **기대 효과**: `expected_outcomes[]` 2\~6개
10. **부록/참고 링크**: `reference_links[]` (title, url)

### H-2. 자리표시자 키(요약)

* 텍스트: `brand_name`, `slogan`, `story_text`, `tone_sentence`, `values[]`, `expected_outcomes[]`
* 이미지 URL: `logo_url`, `story_image`, `mood_images[]`, `use_cases[].image`
* 구조화: `palette.*`, `fonts.*`, `use_cases[].title`, `reference_links[]`

### H-3. 데이터 스키마(JSON Schema, draft-07)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "BrandingPPTPayloadV1",
  "type": "object",
  "required": ["brand_name", "slogan", "story_text", "palette", "fonts"],
  "properties": {
    "brand_name": {"type": "string", "minLength": 1, "maxLength": 40},
    "slogan": {"type": "string", "minLength": 1, "maxLength": 40},
    "logo_url": {"type": ["string", "null"], "format": "uri"},
    "story_text": {"type": "string", "minLength": 30, "maxLength": 1200},
    "story_image": {"type": ["string", "null"], "format": "uri"},
    "values": {
      "type": "array", "minItems": 3, "maxItems": 6,
      "items": {"type": "string", "minLength": 1, "maxLength": 12}
    },
    "tone_keywords": {
      "type": "array", "minItems": 3, "maxItems": 8,
      "items": {"type": "string", "minLength": 1, "maxLength": 10}
    },
    "tone_sentence": {"type": ["string", "null"], "maxLength": 100},
    "palette": {
      "type": "object",
      "required": ["primary"],
      "properties": {
        "primary": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
        "secondary": {"type": ["string", "null"], "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
        "accent": {"type": ["string", "null"], "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
        "bg_soft": {"type": ["string", "null"], "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"}
      }
    },
    "fonts": {
      "type": "object",
      "required": ["heading", "body"],
      "properties": {
        "heading": {"type": "string", "maxLength": 40},
        "body": {"type": "string", "maxLength": 40}
      }
    },
    "mood_images": {
      "type": "array", "minItems": 3, "maxItems": 9,
      "items": {"type": "string", "format": "uri"}
    },
    "use_cases": {
      "type": "array", "minItems": 0, "maxItems": 6,
      "items": {
        "type": "object",
        "required": ["title", "image"],
        "properties": {
          "title": {"type": "string", "maxLength": 40},
          "image": {"type": "string", "format": "uri"}
        }
      }
    },
    "expected_outcomes": {
      "type": "array", "minItems": 2, "maxItems": 6,
      "items": {"type": "string", "maxLength": 30}
    },
    "reference_links": {
      "type": "array", "minItems": 0, "maxItems": 8,
      "items": {
        "type": "object",
        "required": ["title", "url"],
        "properties": {
          "title": {"type": "string", "maxLength": 60},
          "url": {"type": "string", "format": "uri"}
        }
      }
    }
  },
  "additionalProperties": false
}
```

### H-4. 생성·검증 규칙

* **우선순위**: 입력폼 ▶ 1차 기획물 ▶ AI 생성(누락 필드만 보완)
* **한글 품질**: 맞춤법·띄어쓰기 교정 → 길이 제한(표지 20자, 본문 600자 등) 적용
* **이미지**: 최소 1200px, 비율 자동 크롭, 배경 저채도 처리 후 텍스트 오버레이
* **색상 대비**: WCAG 대비 체크(배경/글자 자동 전환)
* **검증 실패 시**: 승인 버튼 비활성화 + 누락/오류 항목 하이라이트

### H-5. 파일 네이밍/메타

* 파일명: `브랜딩_{brand_name}_{YYMMDD}_v{n}.pptx`
* 메타: `{templateVersion, schemaVersion:"1.0.0", aiCoverage:0~1, approvedBy, approvedAt}`

### H-6. 샘플 Payload

```json
{
  "brand_name": "타피네헤어",
  "slogan": "예약이 쉬워지는 동네 살롱",
  "logo_url": "https://cdn.example.com/logo.png",
  "story_text": "우리 동네에서 시작한…",
  "values": ["진정성", "전문성", "합리성"],
  "tone_keywords": ["친근함", "명확함", "경쾌함"],
  "palette": {"primary":"#3A7BD5","secondary":"#FF8A65","accent":"#00C853","bg_soft":"#F7F8FA"},
  "fonts": {"heading":"Pretendard SemiBold","body":"Noto Sans KR"},
  "mood_images": ["https://cdn.example.com/mood1.jpg", "https://cdn.example.com/mood2.jpg", "https://cdn.example.com/mood3.jpg"],
  "use_cases": [{"title":"배너 예시","image":"https://cdn.example.com/banner.jpg"}],
  "expected_outcomes": ["인지도 상승", "재방문율 20%↑"],
  "reference_links": [{"title":"인스타그램","url":"https://instagram.com/brand"}]
}
```
