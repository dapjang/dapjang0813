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
  const [aiDraft, setAiDraft] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiModel, setAiModel] = useState<string | null>(null);
  const [aiUsage, setAiUsage] = useState<any>(null);
  const [isGeneratingPPT, setIsGeneratingPPT] = useState(false);
  const [generatedFileUrl, setGeneratedFileUrl] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [isSavingSummary, setIsSavingSummary] = useState(false);
  const [statusLogs, setStatusLogs] = useState<any[]>([]);
  const [isRegenerating, setIsRegenerating] = useState(false);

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
      
      // 상태 변경 이력 로드
      await loadStatusLogs();
      
    } catch (err) {
      console.error('데이터 로드 실패:', err);
      setError('데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadStatusLogs = async () => {
    try {
      const response = await fetch(`/api/admin/applications/${params.id}/status-logs`);
      if (response.ok) {
        const logs = await response.json();
        setStatusLogs(logs);
      }
    } catch (error) {
      console.error('상태 이력 로드 실패:', error);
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

  const handleAIGenerate = async () => {
    if (!application) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applicationId: application.id }),
      });

      if (!response.ok) {
        throw new Error('AI 생성에 실패했습니다.');
      }

      const result = await response.json();
      setAiDraft(result.draft);
      setAiModel(result.model);
      setAiUsage(result.usage);
      
    } catch (err) {
      console.error('AI 생성 오류:', err);
      setError('AI 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePPTGenerate = async () => {
    if (!application) return;
    
    setIsGeneratingPPT(true);
    setError(null);
    
    try {
      const response = await fetch('/api/generate/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applicationId: application.id }),
      });

      if (!response.ok) {
        throw new Error('PPT 생성에 실패했습니다.');
      }

      const result = await response.json();
      setGeneratedFileUrl(result.fileUrl);
      
    } catch (err) {
      console.error('PPT 생성 오류:', err);
      setError('PPT 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGeneratingPPT(false);
    }
  };

  const handleStatusChange = async (newStatus: 'approved' | 'published') => {
    if (!application) return;
    
    setIsUpdatingStatus(true);
    setError(null);
    
    try {
      const response = await fetch('/api/admin/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          applicationId: application.id, 
          status: newStatus,
          changedBy: 'admin', // TODO: 실제 사용자 정보로 교체
          reason: `${newStatus === 'approved' ? '승인' : '배포'} 처리`
        }),
      });

      if (!response.ok) {
        throw new Error('상태 변경에 실패했습니다.');
      }

      // 성공 시 애플리케이션 정보 새로고침
      await loadApplicationData();
      
    } catch (err) {
      console.error('상태 변경 오류:', err);
      setError('상태 변경 중 오류가 발생했습니다.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleRegenerate = async () => {
    if (!application) return;
    
    setIsRegenerating(true);
    setError(null);
    
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applicationId: application.id }),
      });

      if (!response.ok) {
        throw new Error('AI 재생성에 실패했습니다.');
      }

      const result = await response.json();
      setAiDraft(result.draft);
      setAiModel(result.model);
      setAiUsage(result.usage);
      
    } catch (err) {
      console.error('AI 재생성 오류:', err);
      setError('AI 재생성 중 오류가 발생했습니다.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleSummaryEdit = () => {
    if (latestPlanInput?.data?.summary) {
      setSummaryText(latestPlanInput.data.summary);
    }
    setIsEditingSummary(true);
  };

  const handleSummarySave = async () => {
    if (!application || !summaryText.trim()) return;
    
    setIsSavingSummary(true);
    setError(null);
    
    try {
      const response = await fetch('/api/admin/plan-input', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          applicationId: application.id, 
          summary: summaryText.trim() 
        }),
      });

      if (!response.ok) {
        throw new Error('요약 저장에 실패했습니다.');
      }

      // 성공 시 데이터 새로고침
      await loadApplicationData();
      setIsEditingSummary(false);
      
    } catch (err) {
      console.error('요약 저장 오류:', err);
      setError('요약 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSavingSummary(false);
    }
  };

  const handleSummaryCancel = () => {
    setIsEditingSummary(false);
    setSummaryText('');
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
                
                {/* 요약 편집 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <dt className="text-sm font-medium text-gray-500">요약</dt>
                    {!isEditingSummary && (
                      <button
                        onClick={handleSummaryEdit}
                        className="text-xs text-blue-600 hover:text-blue-800"
                      >
                        편집
                      </button>
                    )}
                  </div>
                  <dd className="mt-1">
                    {isEditingSummary ? (
                      <div className="space-y-2">
                        <textarea
                          value={summaryText}
                          onChange={(e) => setSummaryText(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                          rows={3}
                          placeholder="요약을 입력하세요..."
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={handleSummarySave}
                            disabled={isSavingSummary}
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
                          >
                            {isSavingSummary ? '저장 중...' : '저장'}
                          </button>
                          <button
                            onClick={handleSummaryCancel}
                            className="px-3 py-1 bg-gray-300 text-gray-700 text-xs rounded hover:bg-gray-400"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-900 bg-gray-50 p-2 rounded border min-h-[3rem]">
                        {latestPlanInput.data?.summary || '요약이 없습니다.'}
                      </div>
                    )}
                  </dd>
                </div>
                
                {hasPlanInputData(latestPlanInput) && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">전체 데이터</dt>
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

        {/* AI 생성 결과 */}
        {aiDraft && (
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">AI 생성 결과</h2>
              <button
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50"
              >
                {isRegenerating ? '재생성 중...' : '재생성'}
              </button>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap">{aiDraft}</pre>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              모델: {aiModel || 'gpt-3.5-turbo'} | 생성일: {new Date().toLocaleString('ko-KR')}
              {aiUsage && (
                <span className="ml-2">
                  | 토큰: {aiUsage.total} (입력: {aiUsage.prompt}, 출력: {aiUsage.completion})
                </span>
              )}
            </div>
          </div>
        )}

        {/* 생성된 파일 */}
        {generatedFileUrl && (
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">생성된 파일</h2>
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium text-gray-900">PPT 보고서</p>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      v2
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">생성일: {new Date().toLocaleString('ko-KR')}</p>
                </div>
                <a
                  href={generatedFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  다운로드
                </a>
              </div>
            </div>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">관리 액션</h2>
          <div className="flex space-x-4">
            <button
              onClick={handleAIGenerate}
              disabled={isGenerating}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? '생성 중...' : 'AI 생성'}
            </button>
            <button
              onClick={handlePPTGenerate}
              disabled={isGeneratingPPT}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingPPT ? '생성 중...' : 'PPT 출력'}
            </button>
            <button
              onClick={() => handleStatusChange('approved')}
              disabled={isUpdatingStatus}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdatingStatus ? '처리 중...' : '승인'}
            </button>
            <button
              onClick={() => handleStatusChange('published')}
              disabled={isUpdatingStatus}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdatingStatus ? '처리 중...' : '배포'}
            </button>
          </div>
        </div>

        {/* 상태 변경 이력 */}
        {statusLogs.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">상태 변경 이력</h2>
            <div className="space-y-3">
              {statusLogs.map((log, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div>
                    <span className="text-sm font-medium text-gray-900">
                      {log.fromStatus} → {log.toStatus}
                    </span>
                    {log.reason && (
                      <p className="text-xs text-gray-600 mt-1">{log.reason}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {log.changedBy}
                    </p>
                    <p className="text-xs text-gray-400">
                      {log.createdAt ? new Date(log.createdAt.toDate()).toLocaleString('ko-KR') : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 