import { CRM2_BASE } from './client';

export const MAX_IMAGES = 10;

interface UploadResponse {
  status: number;
  message?: string;
  url?: string;
  file_url?: string;
}

export async function uploadImageToS3(params: {
  file: File;
  email: string;
  index: number;
}): Promise<{ success: boolean; message: string; fileName: string; url?: string }> {
  const { file, email, index } = params;
  
  const timestamp = Date.now();
  const fileName = `IMG_${email.replace(/[^a-z0-9]/gi, '_')}_${timestamp}_${index}.jpg`;
  
  // Create folder path: YYYY/MM/DD/email
  const date = new Date();
  const folder = `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}/${email.replace(/[^a-z0-9]/gi, '_')}`;
  
  try {
    const userId = import.meta.env.VITE_USER_ID || '7';
    const apiKey = import.meta.env.VITE_API_KEY || 'OkK8oSD2@krCD7=gN2DZ';
    
    // Exact Angular implementation - multipart FormData
    const formData = new FormData();
    formData.append('X_API_KEY', apiKey);
    formData.append('user_id', userId);
    formData.append('bucketName', 'icare-raf');
    formData.append('fileName', fileName);
    formData.append('folder', folder);
    formData.append('file', file, fileName);
    
    const response = await fetch(`${CRM2_BASE}/api/cdata/upload_to_s3`, {
      method: 'POST',
      body: formData,
    });

    const responseText = await response.text();
    let result: UploadResponse;

    try {
      result = JSON.parse(responseText);
    } catch {
      return {
        success: false,
        message: responseText || 'Upload failed',
        fileName,
      };
    }

    if (!result.status || !result.url) {
      return {
        success: false,
        message: result.message || 'Upload failed',
        fileName,
      };
    }

    return {
      success: true,
      message: 'Uploaded to S3',
      fileName,
      url: result.url || result.file_url,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Upload failed',
      fileName,
    };
  }
}

export async function fetchImagesByEmail(): Promise<{ fileName: string; url: string }[]> {
  // For now, we'll rely on local storage of uploaded images
  // The API doesn't provide a direct way to list files by email
  // Images are stored in the session
  return [];
}
