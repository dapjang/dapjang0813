import { NextRequest, NextResponse } from 'next/server';
import { doc, updateDoc, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ApplicationStatus, StatusChangeLog } from '@/types/app';
import { getApplication } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { applicationId, status, reason, changedBy } = await request.json();

    if (!applicationId || !status) {
      return NextResponse.json(
        { error: 'applicationId and status are required' },
        { status: 400 }
      );
    }

    // 유효한 상태값인지 확인
    const validStatuses: ApplicationStatus[] = ['draft', 'approved', 'published'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }

    // 애플리케이션 존재 확인 및 이전 상태 저장
    const application = await getApplication(applicationId);
    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    const fromStatus = application.status;

    // TODO: 권한 체크 (Week3에서 구현)
    // const user = await getCurrentUser();
    // if (!hasPermission(user, 'update_application_status')) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    // }

    const applicationRef = doc(db, 'applications', applicationId);
    
    const updateData: any = {
      status,
      updatedAt: serverTimestamp()
    };

    // 상태별 추가 필드
    if (status === 'approved') {
      updateData.approvedAt = serverTimestamp();
    } else if (status === 'published') {
      updateData.publishedAt = serverTimestamp();
    }

    await updateDoc(applicationRef, updateData);

    // 상태 변경 이력 로그 기록
    const statusChangeLog: Omit<StatusChangeLog, 'id'> = {
      applicationId,
      fromStatus,
      toStatus: status,
      changedBy: changedBy || 'system',
      reason: reason || null,
      createdAt: serverTimestamp()
    };

    const statusLogsRef = collection(db, 'applications', applicationId, 'statusLogs');
    await addDoc(statusLogsRef, statusChangeLog);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Status Update Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 