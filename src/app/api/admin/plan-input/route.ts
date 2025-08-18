import { NextRequest, NextResponse } from 'next/server';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getLatestPlanInput } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { applicationId, summary } = await request.json();

    if (!applicationId || !summary) {
      return NextResponse.json(
        { error: 'applicationId and summary are required' },
        { status: 400 }
      );
    }

    // TODO: 권한 체크 (Week3에서 구현)
    // const user = await getCurrentUser();
    // if (!hasPermission(user, 'update_plan_input')) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    // }

    // 최신 planInput 가져오기
    const latestPlanInput = await getLatestPlanInput(applicationId);
    if (!latestPlanInput) {
      return NextResponse.json(
        { error: 'Plan input not found' },
        { status: 404 }
      );
    }

    // planInput 업데이트
    const planInputRef = doc(db, 'applications', applicationId, 'planInputs', latestPlanInput.id);
    
    const updateData = {
      data: {
        ...latestPlanInput.data,
        summary
      },
      updatedAt: serverTimestamp()
    };

    await updateDoc(planInputRef, updateData);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Plan Input Update Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 