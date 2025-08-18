'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createApplication, createPlanInput } from '@/lib/db';
import { OutputType } from '@/types/app';
import FormGenerator from '@/components/FormGenerator';

interface Schema {
  $schema: string;
  title: string;
  type: string;
  required: string[];
  properties: Record<string, any>;
  additionalProperties: boolean;
}

export default function ApplyPage() {
  const router = useRouter();
  const [basicFormData, setBasicFormData] = useState({
    name: '',
    phone: '',
    email: '',
    type: 'report' as OutputType
  });
  const [selectedSchema, setSelectedSchema] = useState<Schema | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'basic' | 'details'>('basic');

  // 스키마 로드 함수
  const loadSchema = async (type: string) => {
    try {
      const response = await fetch(`/api/schemas/${type}`);
      if (response.ok) {
        const schema = await response.json();
        setSelectedSchema(schema);
      }
    } catch (error) {
      console.error('스키마 로드 실패:', error);
    }
  };

  // 출력물 유형 변경 시 스키마 로드
  useEffect(() => {
    if (basicFormData.type) {
      loadSchema(basicFormData.type);
    }
  }, [basicFormData.type]);

  const validateBasicForm = () => {
    if (!basicFormData.name || basicFormData.name.length < 2 || basicFormData.name.length > 30) {
      setError('이름은 2~30자 사이여야 합니다.');
      return false;
    }
    
    const phoneRegex = /^\d{10,11}$/;
    if (!basicFormData.phone || !phoneRegex.test(basicFormData.phone.replace(/\D/g, ''))) {
      setError('연락처는 10~11자리 숫자여야 합니다.');
      return false;
    }
    
    if (basicFormData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(basicFormData.email)) {
      setError('올바른 이메일 형식이 아닙니다.');
      return false;
    }

    setError(null);
    return true;
  };

  const handleBasicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateBasicForm()) {
      return;
    }

    setStep('details');
  };

  const handleDetailsSubmit = async (detailsData: Record<string, any>) => {
    setIsLoading(true);

    try {
      // 1. 애플리케이션 생성
      const applicationId = await createApplication({
        name: basicFormData.name,
        phone: basicFormData.phone.replace(/\D/g, ''),
        email: basicFormData.email || undefined,
        type: basicFormData.type
      });

      // 2. 상세 정보를 포함한 PlanInput 생성
      await createPlanInput({
        applicationId,
        data: detailsData
      });

      // 3. 성공 페이지로 이동
      router.push('/apply/success');

    } catch (err) {
      console.error('신청 처리 오류:', err);
      setError('신청 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setBasicFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getTypeText = (type: string) => {
    const typeMap = {
      branding: '브랜딩',
      website: '웹사이트',
      bizplan: '사업기획서',
      marketing: '마케팅',
      report: '보고서'
    };
    return typeMap[type as keyof typeof typeMap] || type;
  };

  if (step === 'details' && selectedSchema) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="mb-6">
              <button
                onClick={() => setStep('basic')}
                className="text-blue-600 hover:text-blue-800 mb-4"
              >
                ← 기본 정보로 돌아가기
              </button>
              <h1 className="text-3xl font-bold text-gray-900">
                {getTypeText(basicFormData.type)} 상세 정보
              </h1>
              <p className="text-gray-600 mt-2">
                {basicFormData.name}님의 {getTypeText(basicFormData.type)} 요청에 대한 상세 정보를 입력해주세요.
              </p>
            </div>

            <FormGenerator
              schema={selectedSchema}
              onSubmit={handleDetailsSubmit}
              onCancel={() => setStep('basic')}
              loading={isLoading}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          답장 플랫폼 신청
        </h1>
        
        <form onSubmit={handleBasicSubmit} className="space-y-6">
          {/* 이름 */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              이름 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={basicFormData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="홍길동"
              required
            />
          </div>
          
          {/* 연락처 */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              연락처 <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={basicFormData.phone}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="01012345678"
              required
            />
          </div>
          
          {/* 이메일 */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              이메일
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={basicFormData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="example@email.com"
            />
          </div>
          
          {/* 출력물 유형 */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
              출력물 유형 <span className="text-red-500">*</span>
            </label>
            <select
              id="type"
              name="type"
              value={basicFormData.type}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="report">보고서</option>
              <option value="branding">브랜딩 자료</option>
              <option value="website">홈페이지</option>
              <option value="bizplan">사업기획서</option>
              <option value="marketing">홍보기획서</option>
            </select>
          </div>
          
          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
          
          {/* 제출 버튼 */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? '처리 중...' : '다음 단계'}
          </button>
        </form>
      </div>
    </div>
  );
} 