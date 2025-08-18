import { NextRequest, NextResponse } from 'next/server';
import { getApplication, getLatestPlanInput } from '@/lib/db';
import { uploadFile } from '@/lib/storage';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { GeneratedOutput } from '@/types/app';
import { buildOnePager } from '@/modules/output/ppt';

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

    // 3. PPT 데이터 구성
    const pptData = buildPPTData(application, planInput);

    // 4. PPT 생성 (PptxGenJS 사용)
    const pptBuffer = await buildOnePager(pptData);

    // 5. Storage에 업로드
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const fileName = `report_${dateStr}_v2.pptx`;
    const storagePath = `outputs/${applicationId}/${fileName}`;

    const { url: fileUrl } = await uploadFile(
      storagePath,
      pptBuffer,
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );

    // 6. Firestore에 generatedOutputs 문서 추가
    const generatedOutput: Omit<GeneratedOutput, 'id'> = {
      applicationId,
      type: 'report-onepager',
      fileUrl,
      storagePath,
      templateVersion: 'v2',
      schemaVersion: '1.0.0',
      createdAt: serverTimestamp()
    };

    const generatedOutputsRef = collection(db, 'applications', applicationId, 'generatedOutputs');
    await addDoc(generatedOutputsRef, generatedOutput);

    return NextResponse.json({
      fileUrl,
      storagePath
    });

  } catch (error) {
    console.error('PPT Generate Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PPT 데이터 구성
 */
function buildPPTData(application: any, planInput: any) {
  const typeText = {
    branding: '브랜딩',
    website: '웹사이트',
    bizplan: '사업기획서',
    marketing: '마케팅',
    report: '보고서'
  }[application.type] || application.type;

  const title = `${application.name} - ${typeText} 요약`;
  
  // 요약 텍스트 구성
  let summary = planInput.data?.summary || '기본 요약 정보';
  
  // AI draft가 있으면 추가
  if (planInput.data?.aiDraft) {
    summary += `\n\n${planInput.data.aiDraft}`;
  }

  // 불릿 포인트 구성
  const bullets = [
    `${typeText} 전문 분야 특화 솔루션`,
    '고객 요구사항 기반 체계적 접근',
    '시장 트렌드와 최신 기술 반영'
  ];

  return {
    title,
    summary,
    bullets
  };
} 