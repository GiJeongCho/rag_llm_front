import { useEffect, useState } from 'react';
import type { DocGenRequestType } from '~/api/api';
import { useServerDocuments } from '~/shared/hooks/useDocumentsHooks/useServerDocuments';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import useDocGenStreamManager from './useDocGenStreamManager';
import { useDocGenTemplateManager } from './useDocGenTemplateManager';
import useDocGenTemplatesQuery from './useDocGenTemplatesQuery';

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
 * - 스트리밍 실행
 */
const useDocGenForm = ({ slug, loadedModels }: UseDocGenFormParams) => {
    // 템플릿 데이터
    const { data: templatesData, isLoading: templatesLoading, isError: templatesError } = useDocGenTemplatesQuery();
    //streamManager
    const { displayText, chatId, isStreaming, startDocGen, stopDocGen, reset } = useDocGenStreamManager({ slug });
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
        setVariableValues,
    } = useDocGenTemplateManager({ templates: templatesData?.templates });

    const { documents, removeServerDocument } = useServerDocuments(slug, true); // 서버 문서 관리
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);
    const [promptId, setPromptId] = useState<number | undefined>();

    // 모델 로드 시 첫 번째 모델 선택
    useEffect(() => {
        if (loadedModels.length > 0 && !selectedModel) {
            setSelectedModel(loadedModels[0]);
        }
        if (templatesData?.templates && templatesData.templates.length > 0 && !promptId) {
            setPromptId(templatesData.templates[0].id);
        }
    }, [loadedModels, selectedModel, templatesData, promptId]);

    // 제출 핸들러
    const handleSubmit = () => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }

        if (!selectedTemplate) {
            alert('템플릿을 선택해주세요');
            return;
        }

        // variables 배열 생성
        const variables = selectedTemplate.variables
            .filter((v): v is typeof v & { key: string } => !!v.key)
            .map(v => ({
                key: v.key,
                value: variableValues[v.key] || v.value || '',
            }));
        console.log('variables:', variables);
        console.log('userPrompt:', userPrompt);
        console.log('systemPrompt:', systemPrompt);
        console.log('selectedTemplate:', selectedTemplate);
        console.log('selectedModel:', selectedModel);

        const payload: DocGenRequestType = {
            provider: selectedModel.provider,
            model: selectedModel.name,
            templateId: selectedTemplate.id,
            systemPrompt: systemPrompt || selectedTemplate.systemPrompt,
            userPrompt: userPrompt,
            variables,
        };
        startDocGen(payload);
    };

    // 초기화 핸들러
    const handleReset = () => {
        if (isStreaming) {
            stopDocGen();
        } else {
            setSystemPrompt('');
            setUserPrompt('');
            setVariableValues({});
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
        selectedTask,
        selectedTemplate,
        systemPrompt,
        userPrompt,
        variableValues,
        promptId,
        subcategory: selectedTemplate?.name as 'report' | 'business_trip' | 'meeting' | undefined, // 하드코딩 대신 템플릿에서 가져오기,
        // 스트리밍 상태
        displayText,
        chatId,
        isStreaming,
        // 핸들러
        setSelectedModel,
        handleTaskChange,
        handleVariableChange,
        setSystemPrompt,
        setUserPrompt,
        handleSubmit,
        handleReset,
        stopDocGen,
    };
};

export default useDocGenForm;
