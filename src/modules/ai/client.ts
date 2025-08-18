// OpenAI 클라이언트 래퍼
// 재시도 로직과 타임아웃 처리 포함

import OpenAI from 'openai';

interface AIClientOptions {
  maxTokens?: number;
  temperature?: number;
}

interface AIClientResponse {
  text: string;
  model: string;
  usage?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

/**
 * OpenAI 클라이언트 생성
 */
export function createAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set');
  }

  const client = new OpenAI({
    apiKey,
    timeout: 20000, // 20초 타임아웃
  });

  /**
   * AI 모델 호출 (재시도 로직 포함)
   */
  async function call(
    prompt: string, 
    opts: AIClientOptions = {}
  ): Promise<AIClientResponse> {
    const { maxTokens = 500, temperature = 0.7 } = opts;
    const maxRetries = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: '당신은 전문적인 비즈니스 분석가입니다. 명확하고 간결한 요약을 제공하세요.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: maxTokens,
          temperature: temperature,
        });

        const choice = response.choices[0];
        if (!choice?.message?.content) {
          throw new Error('AI 응답이 비어있습니다.');
        }

        return {
          text: choice.message.content,
          model: response.model,
          usage: response.usage ? {
            prompt: response.usage.prompt_tokens,
            completion: response.usage.completion_tokens,
            total: response.usage.total_tokens
          } : undefined
        };

      } catch (error: any) {
        lastError = error;
        
        // 재시도 가능한 에러인지 확인
        const isRetryable = 
          error.status === 429 || // Rate limit
          error.status >= 500 || // Server error
          error.code === 'ECONNRESET' ||
          error.code === 'ETIMEDOUT';

        if (!isRetryable || attempt === maxRetries) {
          throw error;
        }

        // 지수 백오프: 1초, 2초, 4초
        const delay = Math.pow(2, attempt - 1) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError || new Error('AI 호출 실패');
  }

  return { call };
} 