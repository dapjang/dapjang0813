# README — 답장 플랫폼 모듈화 설계 (Cursor 개발 가이드)

> 이 문서는 Cursor AI 개발용 가이드입니다. 전체 설계 중 **MVP 슬라이스**를 우선 개발 범위로 삼습니다.

---

## 1. 개발 목표

- **신청 입력 → AI 처리 → PPT 출력 → 저장/관리**까지 최소 파이프라인 구현
- 출력물 5종(JSON 스키마 기반) 중 **1페이지 요약 보고서 PPT** 우선
- 추후 확장 가능한 모듈 구조 유지

---

## 2. MVP 슬라이스 범위

- **A. 입력수집(Forms)**: 고객 신청/입력폼
- **B. 컨텍스트 빌더(Context)**: 입력 → 프롬프트 변환
- **C. AI 오케스트레이터**: LLM 호출 (빠른 모델)
- **D/E. 템플릿 + 출력기**: PPT one-pager 자동 생성
- **H. 저장소**: Firestore/Storage 저장
- **I. 관리자 콘솔**: 신청 현황/진행상황 관리

👉 결과: 사용자가 입력한 내용이 자동으로 1p PPT 보고서로 생성되고, 관리자가 상태를 관리할 수 있음

---

## 3. 기술 스택

- **프론트엔드**: React(Next.js) + TailwindCSS
- **백엔드/인프라**: Firebase (Auth, Firestore, Storage, Functions, Hosting)
- **문서/PPT 생성**: python-pptx (또는 Google Slides API)

---

## 4. 데이터 구조 (Firestore)

- `applications`: 신청 정보 (출력물 유형, 상태 등)
- `planInputs`: 기획 입력 데이터 (JSON 스키마 기반)
- `generatedOutputs`: 생성된 결과물 (파일 URL, 메타)
- `users`: 사용자 프로필 (hq/admin/agent/customer)

---

## 5. 폴더 구조 제안

```
/project-root
 ├── README.md                 # 이 문서 (모듈화 설계 가이드)
 ├── schema/                   # 출력물 정의 JSON 스키마
 │    ├── bizplan_schema_v1.json
 │    ├── branding_schema_v1.json
 │    ├── marketingplan_schema_v1.json
 │    ├── report_schema_v1.json
 │    └── website_schema_v1.json
 └── docs/                     # 참고용 원본 기획 문서
      ├── dapjang_development_plan.md
      └── dapjang0813.md
```

👉 `schema/` 폴더의 JSON은 모든 입력폼/출력물 검증 기준으로 사용됩니다.

---

## 6. 워크플로

```
신청(폼 입력)
   → 컨텍스트 변환(Context)
   → AI 분석/생성(Orchestrator)
   → 템플릿 적용(PPT One-pager)
   → 파일 저장(Storage)
   → 관리자 상태관리(Admin Console)
```

---

## 7. 첫 Sprint 제안 (2주)

- Week 1: 입력폼(A) + 데이터모델(Firestore) + 관리자 콘솔(I 최소)
  - 각 모듈 개발 후 바로 **스모크 테스트** 수행 (폼 제출 → DB 저장 여부, 콘솔 표시 확인)
- Week 2: AI 오케스트레이터(C) + PPT One-pager(D/E) + 저장(H)
  - 모듈 완성 시점마다 **모듈 단위 테스트** 실행 → 전체 파이프라인 연결 전에 오류 최소화

---

## 8. 다음 단계 확장 (로드맵)

- F. 홈페이지 생성기 → 정적 사이트 배포
- G. 미디어 생성기 → 이미지/영상 생성
- J. 과금 모듈 → 사용량 기반 요금제
- K. 모니터링/로깅

---

## 9. 개발 규칙

- **스키마 우선**: 모든 입력은 JSON Schema 검증 필수
- **버전 관리**: `schemaVersion`, `templateVersion` 필드 포함
- **AI 호출**: 속도 우선 모델로 MVP, 추후 품질 모델 옵션 추가
- **보안**: 역할별 접근 제어(HQ/Admin/Agent/Customer)

---

## 10. 참고 문서 (docs 폴더)

- `dapjang_development_plan.md` (초기 설계)
- `dapjang0813.md` (MVP 풀버전)

---

✅ 이 README와 `schema/` 폴더만 있으면 Cursor가 바로 MVP 개발을 시작할 수 있습니다.

