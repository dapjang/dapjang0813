// 애플리케이션 타입 정의

export type OutputType = 'branding' | 'website' | 'bizplan' | 'marketing' | 'report';
export type ApplicationStatus = 'draft' | 'approved' | 'published';

export interface Application {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: OutputType;
  status: ApplicationStatus;
  searchPhoneLast4: string; // 검색용 마지막 4자리
  createdAt: Date;
  updatedAt: Date;
}

export interface PlanInput {
  id: string;
  applicationId: string;
  data: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateApplicationData {
  name: string;
  phone: string;
  email?: string;
  type: OutputType;
}

export interface CreatePlanInputData {
  applicationId: string;
  data: Record<string, any>;
}

export type GeneratedOutput = {
  id?: string;
  applicationId: string;
  type: 'report-onepager';
  fileUrl: string;
  storagePath: string;
  templateVersion: string;
  schemaVersion: string;
  createdAt: any; // serverTimestamp
}

export type StatusChangeLog = {
  id?: string;
  applicationId: string;
  fromStatus: ApplicationStatus;
  toStatus: ApplicationStatus;
  changedBy: string; // user ID or email
  reason?: string;
  createdAt: any; // serverTimestamp
} 