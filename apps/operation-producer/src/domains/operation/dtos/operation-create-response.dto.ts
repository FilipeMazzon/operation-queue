export interface OperationCreateResponseDto {
  success: boolean;
  jobId?: string;
  message: string;
  isIdempotent: boolean;
}
