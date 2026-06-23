import { CRM2_BASE, CRM3_BASE, postForm } from './client';
import type { ApiResponse, CustomerFormData, TokenResult } from '../types';

export async function generateToken(form: CustomerFormData): Promise<{
  success: boolean;
  message: string;
  result?: TokenResult;
}> {
  const tokenType = form.token_type || '1';
  const commonFields: Record<string, string> = {
    phone: form.phone,
    location_code: form.location_code,
    token_type: tokenType,
    customer_id: form.customer_id,
    first_name: form.first_name,
    last_name: form.last_name,
    email: form.email,
    warranty_status: form.warranty_status,
  };

  let url: string;
  let fields: Record<string, string>;

  if (tokenType === '2') {
    url = `${CRM3_BASE}/token/generate_token`;
    fields = {
      ...commonFields,
      otp: '',
      ticket_id: form.reservation_id,
    };
  } else {
    url = `${CRM2_BASE}/customer/token/generate_token`;
    fields = {
      ...commonFields,
      reservation_id: form.reservation_id,
    };
  }

  const result = await postForm<ApiResponse>(url, fields);

  if (result.status !== 1) {
    return {
      success: false,
      message: result.message ?? 'Token generation failed.',
    };
  }

  return {
    success: true,
    message: 'Token generated successfully.',
    result: {
      token: String(result.token ?? ''),
      ticketId: String(result.ticket_id ?? ''),
      repairId: String(result.hd_id ?? ''),
    },
  };
}
