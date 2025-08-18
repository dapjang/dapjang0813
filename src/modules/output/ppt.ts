// PPT 생성 모듈 (PptxGenJS 사용)
// One-pager 슬라이드 생성

import PptxGenJS from 'pptxgenjs';

// TODO: 템플릿 매핑 로직 추가 (Week4)
// - mapping/report_onepager_v1.json 파일 로드
// - assets/templates/onepager_v1.potx 템플릿 적용
// - 동적 데이터 바인딩 구현
// - 템플릿 버전 관리

interface PPTData {
  title: string;
  period?: {
    start: string;
    end: string;
  };
  summary: string;
  bullets?: string[];
}

/**
 * One-pager PPT 생성
 */
export async function buildOnePager(data: PPTData): Promise<Buffer> {
  const pptx = new PptxGenJS();
  
  // 슬라이드 추가
  const slide = pptx.addSlide();
  
  // 슬라이드 크기 설정 (16:9)
  pptx.layout = 'LAYOUT_16x9';
  
  // 제목
  slide.addText(data.title, {
    x: 0.5,
    y: 0.5,
    w: 9,
    h: 1,
    fontSize: 28,
    bold: true,
    color: '2E3440',
    align: 'center'
  });
  
  // 기간 (있는 경우)
  if (data.period) {
    slide.addText(`${data.period.start} ~ ${data.period.end}`, {
      x: 0.5,
      y: 1.6,
      w: 9,
      h: 0.5,
      fontSize: 14,
      color: '5E81AC',
      align: 'center'
    });
  }
  
  // 요약 단락
  slide.addText(data.summary, {
    x: 0.5,
    y: 2.2,
    w: 9,
    h: 1.5,
    fontSize: 16,
    color: '4C566A',
    align: 'left',
    valign: 'top',
    wrap: true
  });
  
  // 불릿 포인트 (최대 3개)
  const bullets = data.bullets?.slice(0, 3) || [];
  if (bullets.length > 0) {
    const bulletText = bullets.map(bullet => `• ${bullet}`).join('\n');
    slide.addText(bulletText, {
      x: 0.5,
      y: 3.8,
      w: 9,
      h: 1.5,
      fontSize: 14,
      color: '4C566A',
      align: 'left',
      valign: 'top'
    });
  }
  
  // 하단 브랜드 바
  slide.addShape(pptx.ShapeType.RECTANGLE, {
    x: 0,
    y: 5.5,
    w: 10,
    h: 0.3,
    fill: { color: '#4FC3F7' }
  });
  
  // 하단 텍스트
  slide.addText('답장 플랫폼', {
    x: 0.5,
    y: 5.6,
    w: 9,
    h: 0.2,
    fontSize: 12,
    color: 'FFFFFF',
    align: 'center'
  });
  
  // 날짜
  const today = new Date().toLocaleDateString('ko-KR');
  slide.addText(today, {
    x: 8.5,
    y: 5.6,
    w: 1,
    h: 0.2,
    fontSize: 10,
    color: 'FFFFFF',
    align: 'right'
  });
  
  // Buffer로 변환
  const buffer = await pptx.write('nodebuffer');
  return buffer;
} 