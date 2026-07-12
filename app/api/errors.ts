export class ApiError extends Error {
  statusCode?: number;
  originalError?: Error;
  retryable: boolean;

  constructor(message: string, statusCode?: number, retryable?: boolean, originalError?: Error) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.originalError = originalError;
    this.retryable = retryable ?? (statusCode ? statusCode >= 500 : true);
  }

  getUserMessage(): string {
    if (this.message.includes('timeout')) return 'Request took too long.';
    if (this.message.includes('Network')) return 'Unable to connect to the server.';
    if (this.statusCode && this.statusCode >= 500) return 'Server error.';
    return this.message || 'An unexpected error occurred.';
  }
}

export async function retryWithBackoff<T>(fn: () => Promise<T>, maxAttempts = 3, baseDelay = 1000): Promise<T> {
  let last: Error | null = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      last = e instanceof Error ? e : new Error(String(e));
      const retryable = e instanceof ApiError ? e.retryable : last.message.includes('timeout') || last.message.includes('500');
      if (!retryable || attempt === maxAttempts) throw e;
      await new Promise(resolve => setTimeout(resolve, baseDelay * Math.pow(2, attempt - 1)));
    }
  }
  throw last || new Error('Max retries exceeded');
}
