import axios from 'axios';
import { Platform } from 'react-native';

export const API_BASE =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1');

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export function getEmployeeCode(): string {
  return (globalThis as any).__emsEmployeeCode || 'EMP001';
}
