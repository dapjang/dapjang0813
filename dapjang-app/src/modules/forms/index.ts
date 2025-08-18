// A. 입력수집(Forms) 모듈
// 고객 신청/입력폼 처리

export interface ApplicationForm {
  name: string;
  phone: string;
  email?: string;
  centerId: string;
  outputType: 'branding' | 'website' | 'bizplan' | 'marketing' | 'report';
  privacyAgreement: boolean;
  memo?: string;
}

export interface PlanInputForm {
  basic: {
    overview: string;
    productText: string;
  };
  media: {
    productImages: string[];
    logoUrl?: string;
  };
  marketing: {
    audience: string;
    channels: string[];
  };
  goals: {
    expectedOutcome: string;
  };
  notes: {
    customerRequests: string;
  };
}

export class FormsModule {
  // 신청 폼 검증
  validateApplicationForm(form: ApplicationForm): boolean {
    return !!(
      form.name &&
      form.phone &&
      form.centerId &&
      form.outputType &&
      form.privacyAgreement
    );
  }

  // 기획 입력 폼 검증
  validatePlanInputForm(form: PlanInputForm): boolean {
    return !!(
      form.basic.overview &&
      form.basic.productText &&
      form.marketing.audience &&
      form.goals.expectedOutcome
    );
  }
} 