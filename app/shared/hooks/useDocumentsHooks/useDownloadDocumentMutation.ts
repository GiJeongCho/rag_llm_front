import { useMutation } from '@tanstack/react-query';
import api from '~/api';


export const useDownloadDocumentMutation = () => {
    return useMutation({
      mutationKey: ['download-document'],
      mutationFn: async ({ docId, filename }: { docId: string; filename: string }) => {
        // ⚠️ 수정: GET 요청이므로 데이터를 Body({})가 아닌 Query Parameter로 보냅니다.
        const response = await api.v1.downloadEndpointV1DocumentDownloadGet(
          {}, // Body는 빈 객체로 전달
          {
            // @ts-ignore: api.ts 타입 정의상 query가 빠져있을 수 있어 무시하고 주입
            query: { docId, filename },
            format: 'blob',
          }
        );
        return { data: response.data, filename };
      },
      onSuccess: ({ data, filename }) => {
        // 브라우저에서 파일 다운로드 트리거
        const url = window.URL.createObjectURL(new Blob([data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename || 'downloaded_file');
        document.body.appendChild(link);
        link.click();
  
        // 메모리 정리 및 엘리먼트 삭제
        if (link.parentNode) link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      onError: (error) => {
        console.error('Download failed:', error);
        alert('파일을 다운로드하는 중 오류가 발생했습니다.');
      },
    });
  };