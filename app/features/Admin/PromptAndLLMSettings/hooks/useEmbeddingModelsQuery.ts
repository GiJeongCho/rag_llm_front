import { useQuery } from '@tanstack/react-query';
import api from '~/api';

// 프롬프트/LLM 설정 페이지용 - 카테고리별 로드된 모델 목록 조회
export const useEmbeddingModelsQuery = (category: string) => {
	return useQuery({
		queryKey: ['PromptLLM-models', 'loaded', category],
		queryFn: async () => {
			// 카테고리 정규화: API 허용 값 qna | doc_gen | summary | base | all
			let normalized = String(category || '').toLowerCase();
			if (normalized === 'qna' || normalized === 'qnA'.toLowerCase() || normalized === 'q&a') {
				normalized = 'qna';
			} else if (normalized === 'docgen' || normalized === '문서생성') {
				normalized = 'doc_gen';
			} else if (normalized === 'qna') {
				normalized = 'qna';
			} else if (normalized === 'summary') {
				normalized = 'summary';
			} else if (normalized === 'base') {
				normalized = 'base';
			} else if (normalized === 'all') {
				normalized = 'all';
			}
			if (category === 'QnA') {
				normalized = 'qna';
			}

			const res = await api.v1.modelListV1AdminLlmSettingsModelListGet({ category: normalized });
			const data = res.data as any;

			let items: any[] = [];
			if (Array.isArray((data as any)?.models)) {
				items = (data as any).models;
			} else if (Array.isArray((data as any)?.items)) {
				items = (data as any).items;
			} else if (Array.isArray(data)) {
				items = data as any[];
			}

			// 로드/활성 상태가 true인 모델만 추림
			const isLoaded = (x: any): boolean => {
				if (!x || typeof x !== 'object') return false;
				if (typeof x.loaded === 'boolean') return x.loaded;
				if (typeof x.isLoaded === 'boolean') return x.isLoaded;
				if (typeof x.active === 'boolean') return x.active;
				if (typeof x.status === 'string') {
					const s = String(x.status).toLowerCase();
					if (s.indexOf('load') >= 0 && s.indexOf('un') === -1) return true;
				}
				return false;
			};

			const list: string[] = items
				.filter(isLoaded)
				.map((x: any) => {
					if (typeof x === 'string') return x;
					if (x && typeof x === 'object') {
						if (typeof x.name === 'string' && x.name.length > 0) return x.name;
						if (typeof x.model === 'string' && x.model.length > 0) return x.model;
						if (typeof x.id === 'string' && x.id.length > 0) return x.id;
					}
					return '';
				})
				.filter((s: string) => typeof s === 'string' && s.length > 0);

			return list;
		},
		staleTime: 5 * 60 * 1000,
	});
};

