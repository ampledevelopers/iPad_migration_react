export interface CustomerFormData {
  phone: string;
  location_code: string;
  token_type: string;
  customer_id: string;
  first_name: string;
  last_name: string;
  email: string;
  warranty_status: string;
  reservation_id: string;
}

export interface EmployeeSession {
  userId: number;
  employeeId: number;
  branchCode: string;
  userName: string;
  apiKey: string;
  userGroup: string;
}

export interface TokenResult {
  token: string;
  ticketId: string;
  repairId: string;
}

export interface UploadedImage {
  id: string;
  side: string;
  fileName: string;
  previewUrl: string;
  uploadedAt: string;
}

export interface ApiResponse<T = Record<string, unknown>> {
  status: number;
  message?: string;
  data?: T;
  user?: Record<string, unknown>;
  token?: string | number;
  ticket_id?: string | number;
  hd_id?: string | number;
}
