import { useEffect, useState } from 'react';
import { useServerDocuments } from '~/shared/hooks/useDocumentsHooks/useServerDocuments';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import useSummaryStreamManager from './useSummaryStreamManager';
import useSummaryTemplatesQuery from './useSummaryTemplatesQuery';

type UseSummaryFormParams = {
    slug: string;
    loadedModels: ModelListItem[];
};

/**
 * 🎯 Summary 폼 상태 및 로직 관리
 * - 모델/프롬프트 상태
 * - 템플릿 데이터
 * - 스트리밍 관리
 * - 문서 관리
 */
const useSummaryForm = ({ slug, loadedModels }: UseSummaryFormParams) => {
    // 템플릿 데이터
    const { data: templatesData, isLoading: templatesLoading, isError: templatesError } = useSummaryTemplatesQuery();

    // 스트림 매니저
    const { displayText, chatId, isStreaming, startSummary, stopSummary, reset } = useSummaryStreamManager({ slug });

    // 서버 문서 관리
    const { documents, removeServerDocument } = useServerDocuments(slug, true);

    // 폼 상태
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);
    const [systemPrompt, setSystemPrompt] = useState('');
    const [originalText, setOriginalText] = useState('');
    const [userPrompt, setUserPrompt] = useState('');
    const [promptId, setPromptId] = useState<number | undefined>();

    // 템플릿 데이터 로드 시 시스템 프롬프트 설정
    useEffect(() => {
        if (templatesData?.templates?.[0]?.systemPrompt) {
            setSystemPrompt(templatesData.templates[0].systemPrompt);
            setPromptId(templatesData.templates[0].id);
        }
    }, [templatesData]);

    // 모델 로드 시 첫 번째 모델 선택
    useEffect(() => {
        if (loadedModels.length > 0 && !selectedModel) {
            setSelectedModel(loadedModels[0]);
        }
    }, [loadedModels, selectedModel]);

    // 제출 핸들러
    const handleSubmit = () => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }

        startSummary({
            provider: selectedModel.provider,
            model: selectedModel.name,
            systemPrompt,
            originalText,
            userPrompt,
        });
    };

    // 초기화 핸들러
    const handleReset = () => {
        if (isStreaming) {
            stopSummary();
        } else {
            setOriginalText('');
            setUserPrompt('');
            reset();
            // workspace 문서 전체 삭제
            documents.forEach(doc => {
                if (doc.id) {
                    removeServerDocument(String(doc.id));
                }
            });
        }
    };

    return {
        // 데이터
        templatesData,
        templatesLoading,
        templatesError,
        // 폼 상태
        selectedModel,
        systemPrompt,
        originalText,
        userPrompt,
        promptId,
        // 스트리밍 상태
        displayText,
        chatId,
        isStreaming,
        // 핸들러
        setSelectedModel,
        setSystemPrompt,
        setOriginalText,
        setUserPrompt,
        handleSubmit,
        handleReset,
        stopSummary,
    };
};

export default useSummaryForm;
