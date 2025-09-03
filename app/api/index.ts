import axios from 'axios';
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { Api } from './api';

// 환경변수에서 백엔드 URL 가져오기
// 개발 환경에서는 Vite 프록시 사용, 프로덕션에서는 실제 URL 사용
const BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? '' : 'http://localhost:3007');

// Axios 인스턴스 생성
const api =new Api({
  baseURL: BASE_URL,
  withCredentials: true, // 쿠키, 인증 정보 포함
});

// Request 인터셉터
api.instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 요청 전 처리 로직 (나중에 토큰 추가 등)
    // console.log('Request sent:', config);
    return config;
  },
  (error) => {
    // 요청 에러 처리
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response 인터셉터
api.instance.interceptors.response.use(
  (response: AxiosResponse) => {
    // 응답 성공 처리
    // console.log('Response received:', response);
    return response;
  },
  (error) => {
    // 응답 에러 처리 (나중에 토큰 갱신, 에러 핸들링 등)
    console.error('Response error:', error);
    return Promise.reject(error);
  }
);

export default api;
