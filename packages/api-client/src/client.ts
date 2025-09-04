import type { paths } from './types';

export type PaymentIntent = paths['/v1/payment-intents']['post']['responses'][201]['content']['application/json'];
export type PaymentIntentDetails = paths['/v1/payment-intents/{id}']['get']['responses'][200]['content']['application/json'];
export type CreatePaymentIntentRequest = paths['/v1/payment-intents']['post']['requestBody']['content']['application/json'];
export type CreateRefundRequest = paths['/v1/refunds']['post']['requestBody']['content']['application/json'];
export type Refund = paths['/v1/refunds']['post']['responses'][201]['content']['application/json'];

export interface ApiClientConfig {
  baseUrl: string;
  apiKey?: string;
  bearerToken?: string;
}

export class ApiClient {
  private baseUrl: string;
  private apiKey?: string;
  private bearerToken?: string;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.apiKey = config.apiKey;
    this.bearerToken = config.bearerToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {})
    };

    if (this.apiKey) {
      headers['X-API-Key'] = this.apiKey;
    }

    if (this.bearerToken) {
      headers['Authorization'] = `Bearer ${this.bearerToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ApiError(response.status, error.detail || response.statusText, error);
    }

    return response.json();
  }

  async createPaymentIntent(request: CreatePaymentIntentRequest): Promise<PaymentIntent> {
    return this.request<PaymentIntent>('/v1/payment-intents', {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  async getPaymentIntent(id: string): Promise<PaymentIntentDetails> {
    return this.request<PaymentIntentDetails>(`/v1/payment-intents/${id}`);
  }

  async createRefund(request: CreateRefundRequest): Promise<Refund> {
    return this.request<Refund>('/v1/refunds', {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request('/health');
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  return new ApiClient(config);
}