import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { type: string } }
) {
  try {
    const { type } = params;
    
    // 허용된 타입들
    const allowedTypes = ['report', 'bizplan', 'marketing', 'website', 'branding'];
    
    if (!allowedTypes.includes(type)) {
      return NextResponse.json(
        { error: 'Invalid schema type' },
        { status: 400 }
      );
    }

    // 스키마 파일 경로
    const schemaPath = path.join(process.cwd(), 'schema', `${type}_schema_v1.json`);
    
    // 파일 존재 확인
    if (!fs.existsSync(schemaPath)) {
      return NextResponse.json(
        { error: 'Schema not found' },
        { status: 404 }
      );
    }

    // 스키마 파일 읽기
    const schemaContent = fs.readFileSync(schemaPath, 'utf-8');
    const schema = JSON.parse(schemaContent);

    return NextResponse.json(schema);

  } catch (error) {
    console.error('Schema API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 