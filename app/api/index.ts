import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { Api } from './api';

// 🎯 프록시를 사용하므로 상대 경로만 사용
// 개발: vite proxy가 /v1 → http://localhost:8686/v1 로 전달
// 프로덕션: Nginx 등에서 /v1 → 백엔드로 프록시
// 환경변수에서 백엔드 URL 가져오기
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Axios 인스턴스 생성
const api = new Api({
    baseURL: BASE_URL,
    withCredentials: true, // 쿠키, 인증 정보 포함
});

// Request 인터셉터
api.instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // 요청 전 처리 로직 (나중에 토큰 추가 등)
        console.log('🚀 Request sent:', {
            method: config.method?.toUpperCase(),
            url: config.url,
            baseURL: config.baseURL,
            fullURL: `${config.baseURL}${config.url}`,
            withCredentials: config.withCredentials, // ⭐ 쿠키 전송 설정 확인
        });
        
        // withCredentials가 항상 true인지 강제 확인
        if (config.withCredentials !== true) {
            console.warn('⚠️ withCredentials가 false입니다! 강제로 true로 설정합니다.');
            config.withCredentials = true;
        }
        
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
        console.log('✅ Response received:', {
            status: response.status,
            statusText: response.statusText,
            url: response.config.url,
            setCookie: response.headers['set-cookie'], // 쿠키 설정 확인
            data: response.data,
        });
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

        // 401 에러 처리
        if (error.response?.status === 401) {
            const requestUrl = error.config?.url || '';
            // session-info 요청의 401만 리다이렉트 (useSessionCheck에서 처리)
            // 다른 API의 401은 리다이렉트하지 않음 (업로드 중 세션 만료 등)
            const isSessionCheck = requestUrl.includes('/sso/session-info');

            if (isSessionCheck) {
                // 세션 체크 401은 useSessionCheck에서 처리하므로 여기서는 리다이렉트하지 않음
                // (useSessionCheck의 isError → useEffect에서 처리)
                console.warn('🔒 [Interceptor] 세션 체크 401 — useSessionCheck에서 처리');
            } else if (!window.location.pathname.includes('/mock-login')) {
                // 그 외 API 401 → 로그인 페이지 이동
                console.warn('🔒 [Interceptor] API 401, 로그인 페이지로 이동:', requestUrl);
                window.location.href = '/mock-login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
// 타입 재노출: 훅 등에서 "~/api" 경로로 타입을 가져올 수 있게 함
export type { ModelLoadBodyType } from './api';
// Fine-tuning 요청 타입이 변경됨에 따라, 기존 코드 호환을 위해 별칭으로 재노출
export type { BodyLaunchFineTuningV1AdminLlmFineTuningPostType as FineTuneRequestType } from './api';
