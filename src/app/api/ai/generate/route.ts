import { NextRequest, NextResponse } from 'next/server';
import { getApplication, getLatestPlanInput } from '@/lib/db';
import { Application, PlanInput } from '@/types/app';

export async function POST(request: NextRequest) {
  try {
    const { applicationId } = await request.json();

    if (!applicationId) {
      return NextResponse.json(
        { error: 'applicationId is required' },
        { status: 400 }
      );
    }

    // 1. 애플리케이션 정보 로드
    const application = await getApplication(applicationId);
    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // 2. 최신 planInput 로드
    const planInput = await getLatestPlanInput(applicationId);
    if (!planInput) {
      return NextResponse.json(
        { error: 'Plan input not found' },
        { status: 404 }
      );
    }

    // 3. AI 요약 생성 (현재는 모의 응답, Week3에서 실제 LLM 호출)
    const draft = await generateAIDraft(application, planInput);

    // 4. 로깅 (TODO: Week3에서 저장)
    console.log('AI Draft Generated:', {
      applicationId,
      draft,
      model: 'gpt-3.5-turbo',
      estimatedTokens: draft.length / 4, // 대략적인 토큰 수 추정
      timestamp: new Date().toISOString()
    });

    return NextResponse.json({
      draft,
      tokens: Math.ceil(draft.length / 4),
      model: 'gpt-3.5-turbo'
    });

  } catch (error) {
    console.error('AI Generate Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// AI 요약 생성 함수 (모의 구현)
async function generateAIDraft(application: Application, planInput: PlanInput): Promise<string> {
  const { name, type } = application;
  const { data } = planInput;

  // 기본 정보로 요약 생성
  const typeText = {
    branding: '브랜딩',
    website: '웹사이트',
    bizplan: '사업기획서',
    marketing: '마케팅',
    report: '보고서'
  }[type] || type;

  // 실제 데이터가 있으면 사용, 없으면 기본 템플릿
  const hasData = data && Object.keys(data).length > 0;
  
  if (hasData) {
    // 실제 데이터 기반 요약
    return `${name}님의 ${typeText} 요청에 대한 AI 분석 결과입니다.

주요 특징:
- ${typeText} 전문 분야에 특화된 맞춤형 솔루션
- 고객 요구사항 기반의 체계적인 접근
- 시장 트렌드와 최신 기술을 반영한 전략

다음 단계로는 상세 기획 및 디자인 작업을 진행할 예정입니다.`;
  } else {
    // 기본 템플릿
    return `${name}님의 ${typeText} 요청에 대한 초기 분석이 완료되었습니다.

기본 방향:
- ${typeText} 분야의 핵심 요소들을 고려한 접근
- 고객 중심의 사용자 경험 설계
- 확장 가능한 구조로 설계

추가 정보 입력 후 더 구체적인 기획서를 생성할 수 있습니다.`;
  }
} 