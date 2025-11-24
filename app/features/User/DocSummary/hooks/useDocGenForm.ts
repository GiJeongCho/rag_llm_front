import { useCallback, useEffect, useState } from 'react';
import type { DocGenRequestType, RoutersPromptTemplateDocGenTemplatesTemplateListItemType } from '~/api/api';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import type { ServerDocument } from '~/shared/ui/DocumentUpload/UploadList/UploadList';

// ============================================
// 🔧 모델 선택
// ============================================
export const useSelectedModel = (loadedModels: ModelListItem[] = []) => {
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);

    useEffect(() => {
        if (loadedModels.length > 0 && !selectedModel) {
            setSelectedModel(loadedModels[0]);
        }
    }, [loadedModels, selectedModel]);

    return [selectedModel, setSelectedModel] as const;
};

// ============================================
// 🔧 태스크 선택
// ============================================
export const useSelectedTask = () => {
    return useState<string>('');
};

// ============================================
// 🔧 선택된 템플릿 찾기 (헬퍼 함수)
// ============================================
export const getSelectedTemplate = (templates: RoutersPromptTemplateDocGenTemplatesTemplateListItemType[] | undefined, selectedTask: string) => {
    return templates?.find(template => template.name === selectedTask);
};

// ============================================
// 🔧 프롬프트 상태
// ============================================
export const useSystemPrompt = (initialValue: string = '') => {
    return useState<string>(initialValue);
};

export const useUserPrompt = (initialValue: string = '') => {
    return useState<string>(initialValue);
};

// ============================================
// 🔧 변수 값 관리
// ============================================
export const useVariableValues = (initialValues: Record<string, string> = {}) => {
    const [variableValues, setVariableValues] = useState<Record<string, string>>(initialValues);

    const handleVariableChange = useCallback((key: string, value: string) => {
        setVariableValues(prev => ({
            ...prev,
            [key]: value,
        }));
    }, []);

    return { variableValues, setVariableValues, handleVariableChange };
};

// ============================================
// 🔧 템플릿 변경 핸들러
// ============================================
type UseTaskChangeHandlerParams = {
    templates: RoutersPromptTemplateDocGenTemplatesTemplateListItemType[] | undefined;
    setSelectedTask: (task: string) => void;
    setSystemPrompt: (prompt: string) => void;
    setUserPrompt: (prompt: string) => void;
    setVariableValues: (values: Record<string, string>) => void;
};

export const useTaskChangeHandler = ({ templates, setSelectedTask, setSystemPrompt, setUserPrompt, setVariableValues }: UseTaskChangeHandlerParams) => {
    const handleTaskChange = useCallback(
        (taskName: string) => {
            setSelectedTask(taskName);
            const template = templates?.find(t => t.name === taskName);

            if (template) {
                setSystemPrompt(template.systemPrompt || '');
                setUserPrompt(template.userPrompt || '');

                // variables 초기화
                if (template.variables) {
                    const initialValues = template.variables.reduce((acc, variable) => {
                        if (variable.key) {
                            acc[variable.key] = variable.value || '';
                        }
                        return acc;
                    }, {} as Record<string, string>);
                    setVariableValues(initialValues);
                } else {
                    setVariableValues({});
                }
            }
        },
        [templates, setSelectedTask, setSystemPrompt, setUserPrompt, setVariableValues]
    );

    return { handleTaskChange };
};

// ============================================
// 🔧 템플릿 선택 (promptId)
// ============================================
export const useSelectedTemplate = (templates: RoutersPromptTemplateDocGenTemplatesTemplateListItemType[] | undefined) => {
    const [promptId, setPromptId] = useState<number | undefined>();

    useEffect(() => {
        if (templates && templates.length > 0 && !promptId) {
            setPromptId(templates[0].id);
        }
    }, [templates, promptId]);

    return [promptId, setPromptId] as const;
};

// ============================================
// 🔧 제출 로직
// ============================================
type UseDocGenSubmitParams = {
    selectedModel: ModelListItem | null;
    selectedTemplate: RoutersPromptTemplateDocGenTemplatesTemplateListItemType | undefined;
    systemPrompt: string;
    userPrompt: string;
    variableValues: Record<string, string>;
    startDocGen: (payload: DocGenRequestType) => void;
};

export const useDocGenSubmit = (params: UseDocGenSubmitParams) => {
    const { selectedModel, selectedTemplate, systemPrompt, userPrompt, variableValues, startDocGen } = params;

    const handleSubmit = useCallback(() => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }

        if (!selectedTemplate) {
            alert('템플릿을 선택해주세요');
            return;
        }

        const variables = selectedTemplate.variables
            .filter((v): v is typeof v & { key: string } => !!v.key)
            .map(v => ({
                key: v.key,
                value: variableValues[v.key] || v.value || '',
            }));

        const payload: DocGenRequestType = {
            provider: selectedModel.provider,
            model: selectedModel.name,
            templateId: selectedTemplate.id,
            systemPrompt: systemPrompt || selectedTemplate.systemPrompt,
            userPrompt: userPrompt,
            variables,
        };

        startDocGen(payload);
    }, [selectedModel, selectedTemplate, systemPrompt, userPrompt, variableValues, startDocGen]);

    return { handleSubmit };
};

// ============================================
// 🔧 리셋 로직
// ============================================
type UseDocGenResetParams = {
    isStreaming: boolean;
    stopDocGen: () => void;
    setSystemPrompt: (value: string) => void;
    setUserPrompt: (value: string) => void;
    setVariableValues: (values: Record<string, string>) => void;
    reset: () => void;
    documents: ServerDocument[];
    removeServerDocument: (id: string) => void;
};

export const useDocGenReset = (params: UseDocGenResetParams) => {
    const { isStreaming, stopDocGen, setSystemPrompt, setUserPrompt, setVariableValues, reset, documents, removeServerDocument } = params;

    const handleReset = useCallback(() => {
        if (isStreaming) {
            stopDocGen();
        } else {
            setSystemPrompt('');
            setUserPrompt('');
            setVariableValues({});
            reset();

            documents.forEach(doc => {
                if (doc.id) {
                    removeServerDocument(String(doc.id));
                }
            });
        }
    }, [isStreaming, stopDocGen, setSystemPrompt, setUserPrompt, setVariableValues, reset, documents, removeServerDocument]);

    return { handleReset };
};

// import { useEffect, useState } from 'react';
// import type { DocGenRequestType } from '~/api/api';
// import { useServerDocuments } from '~/shared/hooks/useDocumentsHooks/useServerDocuments';
// import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
// import useDocGenStreamManager from './useDocGenStreamManager';
// import { useDocGenTemplateManager } from './useDocGenTemplateManager';
// import useDocGenTemplatesQuery from './useDocGenTemplatesQuery';

// type UseDocGenFormParams = {
//     slug: string;
//     loadedModels: ModelListItem[];
// };
// /**
//  * 🎯 DocGen 폼 상태 및 로직 관리
//  * - 모델/템플릿 상태
//  * - 템플릿 데이터
//  * - 변수 관리
//  * - 문서 관리
//  * - 스트리밍 실행
//  */
// const useDocGenForm = ({ slug, loadedModels }: UseDocGenFormParams) => {
//     // 템플릿 데이터
//     const { data: templatesData, isLoading: templatesLoading, isError: templatesError } = useDocGenTemplatesQuery();
//     //streamManager
//     const { displayText, chatId, isStreaming, startDocGen, stopDocGen, reset } = useDocGenStreamManager({ slug });
//     // 템플릿 매니저
//     const {
//         selectedTask,
//         selectedTemplate,
//         systemPrompt,
//         userPrompt,
//         variableValues,
//         handleTaskChange,
//         handleVariableChange,
//         setSystemPrompt,
//         setUserPrompt,
//         setVariableValues,
//     } = useDocGenTemplateManager({ templates: templatesData?.templates });

//     const { documents, removeServerDocument } = useServerDocuments(slug, true); // 서버 문서 관리
//     const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);
//     const [promptId, setPromptId] = useState<number | undefined>();

//     // 모델 로드 시 첫 번째 모델 선택
//     useEffect(() => {
//         if (loadedModels.length > 0 && !selectedModel) {
//             setSelectedModel(loadedModels[0]);
//         }
//         if (templatesData?.templates && templatesData.templates.length > 0 && !promptId) {
//             setPromptId(templatesData.templates[0].id);
//         }
//     }, [loadedModels, selectedModel, templatesData, promptId]);

//     // 제출 핸들러
//     const handleSubmit = () => {
//         if (!selectedModel) {
//             alert('모델을 선택해주세요');
//             return;
//         }

//         if (!selectedTemplate) {
//             alert('템플릿을 선택해주세요');
//             return;
//         }

//         // variables 배열 생성
//         const variables = selectedTemplate.variables
//             .filter((v): v is typeof v & { key: string } => !!v.key)
//             .map(v => ({
//                 key: v.key,
//                 value: variableValues[v.key] || v.value || '',
//             }));
//         console.log('variables:', variables);
//         console.log('userPrompt:', userPrompt);
//         console.log('systemPrompt:', systemPrompt);
//         console.log('selectedTemplate:', selectedTemplate);
//         console.log('selectedModel:', selectedModel);

//         const payload: DocGenRequestType = {
//             provider: selectedModel.provider,
//             model: selectedModel.name,
//             templateId: selectedTemplate.id,
//             systemPrompt: systemPrompt || selectedTemplate.systemPrompt,
//             userPrompt: userPrompt,
//             variables,
//         };
//         startDocGen(payload);
//     };

//     // 초기화 핸들러
//     const handleReset = () => {
//         if (isStreaming) {
//             stopDocGen();
//         } else {
//             setSystemPrompt('');
//             setUserPrompt('');
//             setVariableValues({});
//             reset();
//             // workspace 문서 전체 삭제
//             documents.forEach(doc => {
//                 if (doc.id) {
//                     removeServerDocument(String(doc.id));
//                 }
//             });
//         }
//     };

//     return {
//         // 데이터
//         templatesData,
//         templatesLoading,
//         templatesError,
//         // 폼 상태
//         selectedModel,
//         selectedTask,
//         selectedTemplate,
//         systemPrompt,
//         userPrompt,
//         variableValues,
//         promptId,
//         subcategory: selectedTemplate?.name as 'report' | 'business_trip' | 'meeting' | undefined, // 하드코딩 대신 템플릿에서 가져오기,
//         // 스트리밍 상태
//         displayText,
//         chatId,
//         isStreaming,
//         // 핸들러
//         setSelectedModel,
//         handleTaskChange,
//         handleVariableChange,
//         setSystemPrompt,
//         setUserPrompt,
//         handleSubmit,
//         handleReset,
//         stopDocGen,
//     };
// };

// export default useDocGenForm;
