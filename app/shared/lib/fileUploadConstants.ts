export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB (개별 파일)
export const MAX_TOTAL_SIZE = 20 * 1024 * 1024; // 20MB (전체 합계) - 필요시 조정
export const MAX_FILE_COUNT = 10;

/**
 * 바이트를 읽기 쉬운 파일 크기 문자열로 변환
 * @param bytes 바이트 수
 * @returns 포맷된 문자열 (예: "1.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};