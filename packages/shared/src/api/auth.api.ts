import type {
  LoginFormData,
  RegistrationFormData,
  PasswordResetRequestFormData,
  PasswordResetConfirmFormData,
  MfaVerificationFormData,
} from '../validation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface AuthResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      email: string;
      role: 'patient' | 'doctor' | 'facilitator' | 'admin';
      firstName?: string;
      lastName?: string;
      languagePreference?: string;
      mfaEnabled?: boolean;
    };
    token?: string;
    refreshToken?: string;
    requiresMfa?: boolean;
  };
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface MfaSetupResponse {
  success: boolean;
  data?: {
    secret: string;
    qrCode: string;
  };
  error?: {
    code: string;
    message: string;
  };
}

class AuthAPI {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'An error occurred');
    }

    return data as T;
  }

  async login(credentials: LoginFormData): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(data: RegistrationFormData): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout(token: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>('/api/auth/logout', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  async requestPasswordReset(
    data: PasswordResetRequestFormData
  ): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async resetPassword(
    data: PasswordResetConfirmFormData
  ): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async setupMfa(token: string): Promise<MfaSetupResponse> {
    return this.request<MfaSetupResponse>('/api/users/mfa/enable', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async verifyMfa(data: MfaVerificationFormData, token?: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/users/mfa/verify', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }
}

export const authAPI = new AuthAPI();
