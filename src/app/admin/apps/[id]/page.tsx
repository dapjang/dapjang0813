'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getApplication, getLatestPlanInput } from '@/lib/db';
import { Application, PlanInput } from '@/types/app';

interface PageProps {
  params: {
    id: string;
  };
}

export default function AdminAppDetailPage({ params }: PageProps) {
  const [application, setApplication] = useState<Application | null>(null);
  const [latestPlanInput, setLatestPlanInput] = useState<PlanInput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadApplicationData();
  }, [params.id]);

  const loadApplicationData = async () => {
    try {
      setIsLoading(true);
      
      // 애플리케이션 정보 로드
      const app = await getApplication(params.id);
      if (!app) {
        setError('신청 정보를 찾을 수 없습니다.');
        return;
      }
      setApplication(app);
      
      // 최신 PlanInput 로드
      const planInput = await getLatestPlanInput(params.id);
      setLatestPlanInput(planInput);
      
    } catch (err) {
      console.error('데이터 로드 실패:', err);
      setError('데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { color: 'bg-yellow-100 text-yellow-800', text: '작성중' },
      approved: { color: 'bg-green-100 text-green-800', text: '승인됨' },
      published: { color: 'bg-blue-100 text-blue-800', text: '배포됨' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const getTypeText = (type: string) => {
    const typeMap = {
      branding: '브랜딩',
      website: '홈페이지',
      bizplan: '사업기획서',
      marketing: '홍보기획서',
      report: '보고서'
    };
    
    return typeMap[type as keyof typeof typeMap] || type;
  };

  const hasPlanInputData = (planInput: PlanInput | null) => {
    if (!planInput) return false;
    return Object.keys(planInput.data).length > 0;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">데이터를 불러오는 중...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error || '신청 정보를 찾을 수 없습니다.'}
          </div>
          <Link
            href="/admin/apps"
            className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            목록으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* 헤더 */}
        <div className="mb-6">
          <Link
            href="/admin/apps"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            목록으로 돌아가기
          </Link>
          
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">신청 상세</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">ID: {application.id}</span>
              {getStatusBadge(application.status)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 기본 정보 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">기본 정보</h2>
            
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">이름</dt>
                <dd className="mt-1 text-sm text-gray-900">{application.name}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">연락처</dt>
                <dd className="mt-1 text-sm text-gray-900">{application.phone}</dd>
              </div>
              
              {application.email && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">이메일</dt>
                  <dd className="mt-1 text-sm text-gray-900">{application.email}</dd>
                </div>
              )}
              
              <div>
                <dt className="text-sm font-medium text-gray-500">출력물 유형</dt>
                <dd className="mt-1 text-sm text-gray-900">{getTypeText(application.type)}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">신청일</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(application.createdAt)}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">최종 수정일</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(application.updatedAt)}</dd>
              </div>
            </dl>
          </div>

          {/* 기획 입력 현황 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">기획 입력 현황</h2>
            
            {latestPlanInput ? (
              <div className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">최근 입력일</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatDate(latestPlanInput.createdAt)}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">입력 상태</dt>
                  <dd className="mt-1">
                    {hasPlanInputData(latestPlanInput) ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        입력 완료
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        입력 대기
                      </span>
                    )}
                  </dd>
                </div>
                
                {hasPlanInputData(latestPlanInput) && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">입력된 데이터</dt>
                    <dd className="mt-1">
                      <pre className="text-xs bg-gray-50 p-2 rounded border overflow-auto max-h-32">
                        {JSON.stringify(latestPlanInput.data, null, 2)}
                      </pre>
                    </dd>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-gray-500">기획 입력 데이터가 없습니다.</p>
              </div>
            )}
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">관리 액션</h2>
          <div className="flex space-x-4">
            <button
              disabled
              className="px-4 py-2 bg-gray-300 text-gray-500 rounded-md cursor-not-allowed"
              title="Week2에서 구현 예정"
            >
              상태 변경
            </button>
            <button
              disabled
              className="px-4 py-2 bg-gray-300 text-gray-500 rounded-md cursor-not-allowed"
              title="Week2에서 구현 예정"
            >
              기획 입력 편집
            </button>
            <button
              disabled
              className="px-4 py-2 bg-gray-300 text-gray-500 rounded-md cursor-not-allowed"
              title="Week2에서 구현 예정"
            >
              AI 생성 시작
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            * 관리 기능은 Week2에서 구현 예정입니다.
          </p>
        </div>
      </div>
    </div>
  );
} 