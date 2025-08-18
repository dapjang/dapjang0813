import { NextRequest, NextResponse } from 'next/server';
import { getApplication, getLatestPlanInput } from '@/lib/db';
import { uploadFile } from '@/lib/storage';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { GeneratedOutput } from '@/types/app';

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

    // 3. PPT 생성 (현재는 더미 PPT, Week3에서 실제 python-pptx 사용)
    const pptBuffer = await generateDummyPPT(application, planInput);

    // 4. Storage에 업로드
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const fileName = `report_${dateStr}_v1.pptx`;
    const storagePath = `outputs/${applicationId}/${fileName}`;

    const { url: fileUrl } = await uploadFile(
      storagePath,
      pptBuffer,
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );

    // 5. Firestore에 generatedOutputs 문서 추가
    const generatedOutput: Omit<GeneratedOutput, 'id'> = {
      applicationId,
      type: 'report-onepager',
      fileUrl,
      storagePath,
      templateVersion: 'v1',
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

// 더미 PPT 생성 함수 (Week3에서 실제 python-pptx로 교체)
async function generateDummyPPT(application: any, planInput: any): Promise<Uint8Array> {
  // 실제 PPT 생성 로직은 Week3에서 구현
  // 현재는 간단한 텍스트 기반 더미 파일 생성
  
  const pptContent = `
답장 플랫폼 - ${application.type.toUpperCase()} 보고서

고객명: ${application.name}
생성일: ${new Date().toLocaleDateString('ko-KR')}

요약:
${planInput.data?.summary || '기본 요약 정보'}

주요 내용:
1. 프로젝트 개요
2. 핵심 전략
3. 예상 성과
4. 다음 단계

---
생성: 답장 플랫폼 AI
버전: v1.0.0
  `.trim();

  // 텍스트를 Uint8Array로 변환 (실제로는 PPTX 바이너리)
  const encoder = new TextEncoder();
  return encoder.encode(pptContent);
} 