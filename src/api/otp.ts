import { CRM2_BASE, postForm } from './client';
import type { ApiResponse } from '../types';

export async function sendCustomerOtp(
  phone: string,
  locationCode: string,
  email: string,
): Promise<{ success: boolean; message: string; otp?: string }> {
  const result = await postForm<ApiResponse<string>>(`${CRM2_BASE}/notification/smsotp`, {
    phone,
    location_code: locationCode,
    email_id: email,
  });

  const otpValue = result.data != null ? String(result.data) : undefined;

  if (!otpValue && result.status !== 1) {
    return {
      success: false,
      message: result.message ?? 'Failed to send OTP.',
    };
  }

  return {
    success: true,
    message: 'OTP sent to customer phone.',
    otp: otpValue,
  };
}

export function verifyCustomerOtp(enteredOtp: string, expectedOtp: string): boolean {
  return enteredOtp.trim() === expectedOtp.trim();
}
