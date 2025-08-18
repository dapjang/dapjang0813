import { NextRequest, NextResponse } from 'next/server';
import { getApplication, getLatestPlanInput } from '@/lib/db';
import { Application, PlanInput } from '@/types/app';
import { createAIClient } from '@/modules/ai/client';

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

    // 3. 요약 대상 텍스트 구성
    const summaryText = buildSummaryText(application, planInput);

    // 4. AI 클라이언트 생성 및 호출
    const aiClient = createAIClient();
    const prompt = `브랜드 톤: 친근 / 5문장 요약 / 핵심 3포인트 bullet

다음 내용을 바탕으로 요약해주세요:

${summaryText}`;

    const result = await aiClient.call(prompt, {
      maxTokens: 300,
      temperature: 0.7
    });

    // 5. 로깅
    console.log('AI Draft Generated:', {
      applicationId,
      model: result.model,
      usage: result.usage,
      timestamp: new Date().toISOString()
    });

    return NextResponse.json({
      draft: result.text,
      model: result.model,
      usage: result.usage
    });

  } catch (error: any) {
    console.error('AI Generate Error:', error);
    
    // 구체적인 에러 메시지 제공
    let errorMessage = 'AI 생성 중 오류가 발생했습니다.';
    let statusCode = 500;

    if (error.status === 429) {
      errorMessage = '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.';
      statusCode = 429;
    } else if (error.status === 401) {
      errorMessage = 'API 키를 확인해주세요.';
      statusCode = 401;
    } else if (error.message?.includes('OPENAI_API_KEY')) {
      errorMessage = 'OpenAI API 키가 설정되지 않았습니다.';
      statusCode = 500;
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: statusCode }
    );
  }
}

/**
 * 요약 대상 텍스트 구성
 */
function buildSummaryText(application: Application, planInput: PlanInput): string {
  const { name, type, phone, email } = application;
  const { data } = planInput;

  const typeText = {
    branding: '브랜딩',
    website: '웹사이트',
    bizplan: '사업기획서',
    marketing: '마케팅',
    report: '보고서'
  }[type] || type;

  let content = `고객명: ${name}
연락처: ${phone}
${email ? `이메일: ${email}` : ''}
요청 유형: ${typeText}

`;

  // planInput 데이터가 있으면 추가
  if (data && Object.keys(data).length > 0) {
    if (data.summary) {
      content += `기존 요약: ${data.summary}\n\n`;
    }
    
    // 기타 데이터 필드들 추가
    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'summary' && value) {
        content += `${key}: ${value}\n`;
      }
    });
  } else {
    content += '추가 정보: 기본 요청 (상세 정보 없음)';
  }

  return content;
} 