import { useEffect, useState } from 'react';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';

/**
 * 🎯 모델 선택 상태와 검증 로직 분리
 */
const useModelSelector = (models: ModelListItem[]) => {
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(models[0] || null);
    const [modelError, setModelError] = useState('');

    // 모델 목록 변경 시 첫 번째 모델 자동 선택
    useEffect(() => {
        if (models.length === 0) {
            setSelectedModel(null);
            return;
        }

        if (selectedModel) {
            const stillExists = models.find(m => m.id === selectedModel.id && m.provider === selectedModel.provider && m.name === selectedModel.name);
            if (stillExists) {
                setSelectedModel(stillExists);
                return;
            }
        }

        setSelectedModel(models[0]);
    }, [models]);

    // 모델 선택 시 에러 초기화
    useEffect(() => {
        if (selectedModel?.provider && selectedModel?.name) {
            setModelError('');
        }
    }, [selectedModel]);

    const validateModel = (): boolean => {
        if (!selectedModel?.provider || !selectedModel?.name) {
            setModelError('모델이 선택되지 않았습니다. 모델을 선택해주세요.');
            return false;
        }
        setModelError('');
        return true;
    };

    return {
        selectedModel,
        setSelectedModel,
        modelError,
        validateModel,
    };
};
export default useModelSelector;
