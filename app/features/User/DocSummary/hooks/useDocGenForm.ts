import { useEffect, useState } from 'react';
import { useServerDocuments } from '~/shared/hooks/hooksDocuments/useServerDocuments';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import useDocGenTemplatesQuery from './useDocGenTemplatesQuery';
import { useTemplateManager } from './useTemplateManager';

type UseDocGenFormParams = {
    slug: string;
    loadedModels: ModelListItem[];
};

/**
 * 🎯 DocGen 폼 상태 및 로직 관리
 * - 모델/템플릿 상태
 * - 템플릿 데이터
 * - 변수 관리
 * - 문서 관리
 */
const useDocGenForm = ({ slug, loadedModels }: UseDocGenFormParams) => {
    // 템플릿 데이터
    const { data: templatesData, isLoading: templatesLoading, isError: templatesError } = useDocGenTemplatesQuery();

    // 템플릿 매니저
    const {
        selectedTask,
        selectedTemplate,
        systemPrompt,
        userPrompt,
        variableValues,
        handleTaskChange,
        handleVariableChange,
        setSystemPrompt,
        setUserPrompt,
    } = useTemplateManager({ templates: templatesData?.templates });

    // 서버 문서 관리
    const { documents, removeServerDocument } = useServerDocuments(slug, true);

    // 모델 상태
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);

    // 모델 로드 시 첫 번째 모델 선택
    useEffect(() => {
        if (loadedModels.length > 0 && !selectedModel) {
            setSelectedModel(loadedModels[0]);
        }
    }, [loadedModels, selectedModel]);

    // 제출 핸들러 (TODO: DocGen 스트리밍 구현 시 수정)
    const handleSubmit = () => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }

        console.log('DocGen 실행:', {
            model: selectedModel,
            systemPrompt,
            userPrompt,
            variableValues,
        });

        // TODO: DocGen 스트리밍 로직 추가
    };

    // 초기화 핸들러
    const handleReset = () => {
        setSystemPrompt('');
        setUserPrompt('');
        // workspace 문서 전체 삭제
        documents.forEach(doc => {
            if (doc.id) {
                removeServerDocument(String(doc.id));
            }
        });
    };

    return {
        // 데이터
        templatesData,
        templatesLoading,
        templatesError,
        // 폼 상태
        selectedModel,
        selectedTask,
        selectedTemplate,
        systemPrompt,
        userPrompt,
        variableValues,
        // 핸들러
        setSelectedModel,
        handleTaskChange,
        handleVariableChange,
        setSystemPrompt,
        setUserPrompt,
        handleSubmit,
        handleReset,
    };
};

export default useDocGenForm;
