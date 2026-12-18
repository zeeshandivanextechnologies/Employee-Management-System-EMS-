import axios from 'axios';
import { Platform } from 'react-native';

const envUrl = process.env.EXPO_PUBLIC_API_URL || '';
const isLocalhost = envUrl.includes('localhost') || envUrl.includes('127.0.0.1');

export const API_BASE =
  Platform.OS === 'web'
    ? envUrl || 'http://localhost:5000/api/v1'
    : !envUrl || isLocalhost
    ? 'https://ems-backend-055f.onrender.com/api/v1'
    : envUrl;

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export function getEmployeeCode(): string {
  return (globalThis as any).__emsEmployeeCode || 'EMP001';
}
