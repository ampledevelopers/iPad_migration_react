export interface ApiResponse<T = Record<string, unknown>> {
  status: number;
  message?: string;
  data?: T;
  tickets?: Record<string, unknown>[];
}
