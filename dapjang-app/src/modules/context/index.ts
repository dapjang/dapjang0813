// B. 컨텍스트 빌더(Context) 모듈
// 입력 → 프롬프트 변환

import { ApplicationForm, PlanInputForm } from '../forms';

export interface ContextData {
  application: ApplicationForm;
  planInput: PlanInputForm;
  outputType: string;
  schemaVersion: string;
}

export interface PromptContext {
  systemPrompt: string;
  userPrompt: string;
  contextData: ContextData;
}

export class ContextBuilder {
  // 입력 데이터를 AI 프롬프트로 변환
  buildPromptContext(
    application: ApplicationForm,
    planInput: PlanInputForm
  ): PromptContext {
    const contextData: ContextData = {
      application,
      planInput,
      outputType: application.outputType,
      schemaVersion: 'v1'
    };

    const systemPrompt = this.getSystemPrompt(application.outputType);
    const userPrompt = this.buildUserPrompt(planInput);

    return {
      systemPrompt,
      userPrompt,
      contextData
    };
  }

  // 출력물 타입별 시스템 프롬프트 생성
  private getSystemPrompt(outputType: string): string {
    const prompts = {
      branding: '당신은 전문 브랜딩 디자이너입니다. 브랜드 아이덴티티를 설계하고 1페이지 PPT를 생성하세요.',
      website: '당신은 웹사이트 기획 전문가입니다. 사용자 요구사항을 분석하고 홈페이지 구조를 설계하세요.',
      bizplan: '당신은 사업 기획 전문가입니다. 사업 모델을 분석하고 사업계획서를 작성하세요.',
      marketing: '당신은 마케팅 전략 전문가입니다. 타겟 고객을 분석하고 마케팅 전략을 수립하세요.',
      report: '당신은 비즈니스 분석가입니다. 데이터를 분석하고 인사이트를 도출하여 보고서를 작성하세요.'
    };

    return prompts[outputType as keyof typeof prompts] || prompts.report;
  }

  // 사용자 입력을 프롬프트로 변환
  private buildUserPrompt(planInput: PlanInputForm): string {
    return `
사업 개요: ${planInput.basic.overview}
제품 설명: ${planInput.basic.productText}
타겟 고객: ${planInput.marketing.audience}
마케팅 채널: ${planInput.marketing.channels.join(', ')}
기대 성과: ${planInput.goals.expectedOutcome}
고객 요청사항: ${planInput.notes.customerRequests}

위 정보를 바탕으로 1페이지 요약 보고서를 작성해주세요.
    `.trim();
  }

  // 컨텍스트 데이터 검증
  validateContext(context: PromptContext): boolean {
    return !!(
      context.systemPrompt &&
      context.userPrompt &&
      context.contextData.application &&
      context.contextData.planInput
    );
  }
} 