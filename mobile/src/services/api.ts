import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL } from '@env';
import * as SecureStore from 'expo-secure-store';
import { AuthResponse, ApiError, User, Location, Shift } from '../types';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use(async (config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        if (error.response?.status === 401) {
          this.clearToken();
        }
        return Promise.reject(error);
      }
    );
  }

  async setToken(token: string) {
    this.token = token;
    await SecureStore.setItemAsync('auth_token', token);
  }

  async getToken(): Promise<string | null> {
    if (!this.token) {
      this.token = await SecureStore.getItemAsync('auth_token');
    }
    return this.token;
  }

  async clearToken() {
    this.token = null;
    await SecureStore.deleteItemAsync('auth_token');
  }

  async authTelegram(telegramId: number, userData?: any): Promise<AuthResponse> {
    const response = await this.api.post('/auth/telegram', {
      telegram_id: telegramId,
      user_data: userData,
    });
    await this.setToken(response.data.access_token);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get('/auth/me');
    return response.data;
  }

  async updateUser(userId: string, data: Partial<User>): Promise<User> {
    const response = await this.api.put(`/users/${userId}`, data);
    return response.data;
  }

  async uploadAvatar(userId: string, uri: string): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('avatar', {
      uri,
      type: 'image/jpeg',
      name: 'avatar.jpg',
    } as any);
    
    const response = await this.api.post(`/users/${userId}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getActiveBaristas(): Promise<any[]> {
    const response = await this.api.get('/locations/active-baristas');
    return response.data;
  }

  async updateLocation(location: {
    latitude: number;
    longitude: number;
    address: string;
  }): Promise<Location> {
    const response = await this.api.post('/locations/update', location);
    return response.data;
  }

  async checkIn(address: string, latitude: number, longitude: number): Promise<{ shift_id: string; status: string }> {
    const response = await this.api.post('/shifts/check-in', {
      address,
      latitude,
      longitude,
    });
    return response.data;
  }

  async checkOut(): Promise<{ status: string; shift: Shift }> {
    const response = await this.api.post('/shifts/check-out');
    return response.data;
  }

  async getActiveShift(): Promise<Shift | null> {
    const response = await this.api.get('/shifts/active');
    return response.data;
  }
}

export const api = new ApiService();