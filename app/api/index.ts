import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { Api } from './api';

// 환경변수에서 백엔드 URL 가져오기
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3005'; //TODO 환경별 백엔드 오리진 환경변수에 넣으삼

// Axios 인스턴스 생성
const api = new Api({
    baseURL: BASE_URL,
    withCredentials: true, // 쿠키, 인증 정보 포함
});

// Request 인터셉터
api.instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // 요청 전 처리 로직 (나중에 토큰 추가 등)
        try {
            const isFineTuningStatusGet =
                (config.method || '').toLowerCase() === 'get' && (config.url || '').includes('/v1/admin/llm/fine-tuning');
            if (!isFineTuningStatusGet) {
                console.log('Request sent:', {
                    method: config.method?.toUpperCase(),
                    url: config.url,
                    baseURL: config.baseURL,
                    fullURL: `${config.baseURL}${config.url}`,
                });
            }
        } catch {}
        return config;
    },
    error => {
        // 요청 에러 처리
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Response 인터셉터
api.instance.interceptors.response.use(
    (response: AxiosResponse) => {
        // 응답 성공 처리
        try {
            const method = (response.config.method || '').toLowerCase();
            const url = response.config.url || '';
            const isFineTuningStatusGet = method === 'get' && url.includes('/v1/admin/llm/fine-tuning');
            if (!isFineTuningStatusGet) {
                console.log('Response received:', {
                    status: response.status,
                    statusText: response.statusText,
                    url: response.config.url,
                    data: response.data,
                });
            }
        } catch {}
        return response;
    },
    error => {
        // 응답 에러 처리 (나중에 토큰 갱신, 에러 핸들링 등)
        console.error('Response error:', {
            message: error.message,
            code: error.code,
            status: error.response?.status,
            statusText: error.response?.statusText,
            url: error.config?.url,
            baseURL: error.config?.baseURL,
        });
        return Promise.reject(error);
    }
);

export default api;
// 타입 재노출: 훅 등에서 "~/api" 경로로 타입을 가져올 수 있게 함
export type { FineTuneRequestType, ModelLoadBodyType } from './api';
