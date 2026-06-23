import { CRM3_BASE, postForm } from './client';
import type { ApiResponse, EmployeeSession } from '../types';

export interface LoginStartResult {
  success: boolean;
  message: string;
}

export async function startEmployeeLogin(
  empId: string,
  password: string,
): Promise<LoginStartResult> {
  const result = await postForm<ApiResponse>(`${CRM3_BASE}/auth/ilogin`, {
    emp_id: empId,
    password,
    version: '1.0.0',
  });

  if (result.status === 0 || (result as { IntenetIssue?: string }).IntenetIssue) {
    return {
      success: false,
      message: result.message ?? 'Login failed. Check credentials.',
    };
  }

  return { success: true, message: 'OTP sent. Enter the code to continue.' };
}

export async function verifyEmployeeOtp(
  empId: string,
  password: string,
  otp: string,
): Promise<{ success: boolean; message: string; session?: EmployeeSession }> {
  const result = await postForm<ApiResponse>(`${CRM3_BASE}/auth/verify_otp`, {
    user_id: empId,
    emp_id: empId,
    otp,
    password,
  });

  if (result.status === 0) {
    return {
      success: false,
      message: result.message ?? 'Invalid OTP.',
    };
  }

  const user = result.user ?? {};
  const session: EmployeeSession = {
    userId: Number(user.user_id ?? 0),
    employeeId: Number(empId),
    branchCode: String(user.branch_code ?? ''),
    userName: String(user.user_name ?? ''),
    apiKey: String(user.key ?? ''),
    userGroup: String(user.user_group ?? ''),
  };

  return { success: true, message: 'Login successful.', session };
}
