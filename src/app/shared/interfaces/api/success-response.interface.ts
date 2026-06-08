export interface SuccessResponse<TData> {
  message: string;
  data: TData | null;
}
