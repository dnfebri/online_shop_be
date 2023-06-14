export interface GlobalResponse<T> {
  code: number;
  data: T;
  message: string;
}
