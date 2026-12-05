import axios from 'axios';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';
import React from 'react';
import { ApiErrorResponse, ApiValidationError } from '@/common/types/api';
import { ApiClientError } from '@/lib/api/interceptor';

export type { ApiErrorResponse, ApiValidationError };

function formatErrorDescription(
  message: string,
  errors?: ApiValidationError[],
): string {
  if (!errors || errors.length === 0) {
    return message;
  }

  const fieldDetails = errors
    .map((item) => (item.field ? `${item.field}: ${item.message}` : item.message))
    .join(', ');

  return `${message} — ${fieldDetails}`;
}

export const handleApiError = (error: unknown, title: string = 'Protocol Error'): void => {
  let message = 'Internal Server Error';
  let errors: ApiValidationError[] | undefined;

  if (error instanceof ApiClientError) {
    message = error.message || message;
    errors = error.errors ?? error.data?.errors;
  } else if (axios.isAxiosError<ApiErrorResponse>(error)) {
    message = error.response?.data?.message || error.message || message;
    errors = error.response?.data?.errors;
  } else if (error instanceof Error) {
    message = error.message || message;
  }

  const description = formatErrorDescription(message, errors);

  toast.error(title, {
    description,
    icon: React.createElement(AlertCircle, { className: 'h-4 w-4 text-red-500' }),
    duration: 5000,
  });
};
