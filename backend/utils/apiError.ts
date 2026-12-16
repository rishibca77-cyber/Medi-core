export interface FieldValidationError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly errors: FieldValidationError[];
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    errors: FieldValidationError[] = [],
    isOperational = true
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
