// Firestore 컬렉션 참조 헬퍼

import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  DocumentData,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db } from './firebase';
import { Application, PlanInput, CreateApplicationData, CreatePlanInputData } from '@/types/app';

// 컬렉션 참조
export const applicationsRef = collection(db, 'applications');
export const usersRef = collection(db, 'users');

// 애플리케이션 관련 함수
export const createApplication = async (data: CreateApplicationData): Promise<string> => {
  const now = new Date();
  const applicationData = {
    ...data,
    status: 'draft' as const,
    searchPhoneLast4: data.phone.slice(-4),
    createdAt: now,
    updatedAt: now
  };

  const docRef = await addDoc(applicationsRef, applicationData);
  return docRef.id;
};

export const getApplication = async (id: string): Promise<Application | null> => {
  const docRef = doc(db, 'applications', id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Application;
  }
  return null;
};

export const getApplications = async (): Promise<Application[]> => {
  const q = query(applicationsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Application[];
};

export const searchApplicationsByPhone = async (last4Digits: string): Promise<Application[]> => {
  const q = query(
    applicationsRef, 
    where('searchPhoneLast4', '==', last4Digits),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Application[];
};

// PlanInput 관련 함수
export const getPlanInputsRef = (applicationId: string) => 
  collection(db, 'applications', applicationId, 'planInputs');

export const createPlanInput = async (data: CreatePlanInputData): Promise<string> => {
  const planInputsRef = getPlanInputsRef(data.applicationId);
  const now = new Date();
  
  const planInputData = {
    ...data,
    createdAt: now,
    updatedAt: now
  };

  const docRef = await addDoc(planInputsRef, planInputData);
  return docRef.id;
};

export const getLatestPlanInput = async (applicationId: string): Promise<PlanInput | null> => {
  const planInputsRef = getPlanInputsRef(applicationId);
  const q = query(planInputsRef, orderBy('createdAt', 'desc'), limit(1));
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as PlanInput;
  }
  return null;
};

export const getPlanInputs = async (applicationId: string): Promise<PlanInput[]> => {
  const planInputsRef = getPlanInputsRef(applicationId);
  const q = query(planInputsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as PlanInput[];
}; 