import { CRM2_BASE, getJson, postForm } from './client';
import type { ApiResponse, EmployeeSession } from '../types';

const S3_UPLOAD_URL = `${CRM2_BASE}/tickets/AWSS3_upload/uploadFileToS3_v1`;
const MAX_IMAGES = 10;

export { MAX_IMAGES };

export async function uploadImageToDrive(params: {
  file: File;
  ticketId: string;
  session: EmployeeSession;
  side: string;
  type?: string;
}): Promise<{ success: boolean; message: string; fileName: string }> {
  const { file, ticketId, session, side, type = 'SERVICE' } = params;
  const locationPrefix = session.branchCode || 'LOC';
  const fileName = `${type}_${locationPrefix}${ticketId}_${side}.jpeg`;

  const formData = new FormData();
  formData.append('bucket_name', 'icare-raf');
  formData.append('ticket_id', ticketId);
  formData.append('user_id', String(session.userId));
  formData.append('type', type);
  formData.append('side', side);
  formData.append('file', file, fileName);

  const uploadResponse = await fetch(S3_UPLOAD_URL, {
    method: 'POST',
    body: formData,
  });

  const uploadText = await uploadResponse.text();
  let uploadResult: ApiResponse = { status: 0 };

  try {
    uploadResult = JSON.parse(uploadText) as ApiResponse;
  } catch {
    if (!uploadResponse.ok) {
      return {
        success: false,
        message: uploadText || 'Upload failed.',
        fileName,
      };
    }
  }

  await postForm<ApiResponse>(`${CRM2_BASE}/api/tickets/gdrive_image`, {
    file_id: fileName,
    ticket_id: ticketId,
    user_id: String(session.userId),
    X_API_KEY: session.apiKey,
    side,
    type,
  });

  if (uploadResult.status === 0 && uploadText.includes('error')) {
    return {
      success: false,
      message: uploadResult.message ?? 'Upload failed.',
      fileName,
    };
  }

  return {
    success: true,
    message: 'Image uploaded to drive.',
    fileName,
  };
}

export async function fetchTicketImages(params: {
  ticketId: string;
  session: EmployeeSession;
}): Promise<{ side: string; url: string }[]> {
  const { ticketId, session } = params;

  try {
    const url = `${CRM2_BASE}/api/tickets/get?user_id=${session.userId}&X_API_KEY=${encodeURIComponent(session.apiKey)}&ticket_id=${ticketId}`;
    const result = await getJson<ApiResponse & { tickets?: Record<string, unknown>[] }>(url);

    if (result.status !== 1 || !result.tickets?.length) {
      return [];
    }

    const ticket = result.tickets[0];
    const images: { side: string; url: string }[] = [];

    Object.entries(ticket).forEach(([key, value]) => {
      if (
        typeof value === 'string' &&
        (key.toLowerCase().includes('image') || key.toLowerCase().includes('url')) &&
        (value.startsWith('http') || value.startsWith('//'))
      ) {
        images.push({ side: key, url: value });
      }
    });

    return images;
  } catch {
    return [];
  }
}
