// Firebase Storage 유틸리티

import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

export const uploadFile = async (
  path: string, 
  blobOrBuffer: Blob | Uint8Array, 
  contentType: string
): Promise<{ url: string; path: string }> => {
  try {
    const storageRef = ref(storage, path);
    
    await uploadBytes(storageRef, blobOrBuffer, {
      contentType,
      cacheControl: 'public, max-age=31536000' // 1년 캐시
    });

    const downloadURL = await getDownloadURL(storageRef);
    
    return {
      url: downloadURL,
      path
    };
  } catch (error) {
    console.error('Storage upload error:', error);
    throw new Error('파일 업로드에 실패했습니다.');
  }
};

export const getPublicUrl = (path: string): string => {
  // Firebase Storage는 getDownloadURL을 사용해야 함
  // 이 함수는 경로만 반환하고, 실제 URL은 uploadFile에서 반환됨
  return path;
}; 