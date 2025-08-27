export interface ApiResponse<T> {
  code: number;
  data?: T;
  stackTrace?: string;
  message?: string | string[];
  error?: string;
}
