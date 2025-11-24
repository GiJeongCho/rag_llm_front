import { useCallback, useState } from 'react';
import type { RoutersPromptTemplateDocGenTemplatesTemplateListItemType } from '~/api/api';

type UseTemplateManagerProps = {
    templates?: RoutersPromptTemplateDocGenTemplatesTemplateListItemType[];
};

export const useDocGenTemplateManager = ({ templates }: UseTemplateManagerProps) => {
    const [selectedTask, setSelectedTask] = useState<string>('');
    const [systemPrompt, setSystemPrompt] = useState<string>('');
    const [userPrompt, setUserPrompt] = useState<string>('');
    const [variableValues, setVariableValues] = useState<Record<string, string>>({});

    // 선택된 템플릿 찾기
    const selectedTemplate = templates?.find(template => template.name === selectedTask);

    // 템플릿 변경 핸들러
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
        [templates]
    );

    // 변수 값 변경 핸들러
    const handleVariableChange = useCallback((key: string, value: string) => {
        setVariableValues(prev => ({
            ...prev,
            [key]: value,
        }));
    }, []);

    return {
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
    };
};
