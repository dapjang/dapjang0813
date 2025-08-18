import { NextRequest, NextResponse } from 'next/server';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function POST(request: NextRequest) {
  try {
    const { applicationId, status } = await request.json();

    if (!applicationId || !status) {
      return NextResponse.json(
        { error: 'applicationId and status are required' },
        { status: 400 }
      );
    }

    if (!['draft', 'approved', 'published'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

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

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Status Update Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 