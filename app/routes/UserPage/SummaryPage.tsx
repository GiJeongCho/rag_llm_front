import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import type { SummaryRequestType } from '~/api/api';
import useSummaryStreamManager from '~/features/User/DocSummary/hooks/useSummaryStreamManager';
import useSummaryTemplatesQuery from '~/features/User/DocSummary/hooks/useSummaryTemplatesQuery';
import Summary from '~/features/User/DocSummary/Summary';
import { useServerDocuments } from '~/shared/hooks/hooksDocuments/useServerDocuments';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Loading from '~/shared/ui/Loading/Loading';

const SummaryPage = () => {
    const { slug } = useParams();
    // 가드: slug 없으면 종료
    if (!slug) return null;

    // 데이터 패칭
    const { data: templatesData, isLoading, isError } = useSummaryTemplatesQuery();
    const { data: modelsData, isLoading: modelsLoading, isError: modelsError } = useModelListQuery('summary');
    const loadedModels = modelsData?.filter(model => model.loaded) || [];
    // 스트림 매니저 (비즈니스 로직)
    const { displayText, isStreaming, startSummary, stopSummary, reset } = useSummaryStreamManager({ slug });

    // Form 상태
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);
    const [systemPrompt, setSystemPrompt] = useState('');
    const [originalText, setOriginalText] = useState('');
    const [userPrompt, setUserPrompt] = useState('');

    // 서버 문서 로직
    const { documents, removeServerDocument } = useServerDocuments(slug, true);

    // 템플릿 데이터 로드 시 시스템 프롬프트 설정
    useEffect(() => {
        if (templatesData?.templates?.[0]?.systemPrompt) {
            setSystemPrompt(templatesData.templates[0].systemPrompt);
        }
    }, [templatesData]);

    // 모델 로드 시 첫 번째 모델 선택
    useEffect(() => {
        if (loadedModels.length > 0 && !selectedModel) {
            setSelectedModel(loadedModels[0]);
        }
    }, [loadedModels, selectedModel]);

    // 3. 파일 업로드 로직 분리

    // 제출 핸들러
    const handleSubmit = () => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }

        const requestData: SummaryRequestType = {
            provider: selectedModel.provider,
            model: selectedModel.name,
            systemPrompt: systemPrompt || null,
            originalText: originalText || null,
            userPrompt: userPrompt || null,
        };
        console.log('requestData:', requestData.attachments);

        startSummary(requestData);
    };

    // 초기화 핸들러
    const handleReset = () => {
        setOriginalText('');
        setUserPrompt('');
        reset();
        //workspace 문서 전체 삭제
        documents.forEach(doc => {
            if (doc.id) {
                removeServerDocument(String(doc.id));
            }
        });
    };

    // 로딩/에러 처리
    if (isLoading || modelsLoading) {
        return <Loading size="lg" variant="gradient_circle" className="fullpage" />;
    }

    if (isError) return <div>템플릿을 불러올 수 없습니다.</div>;
    if (modelsError) return <div>모델을 불러올 수 없습니다.</div>;

    return (
        <Summary
            workspaceSlug={slug}
            category="summary"
            leftHeader="텍스트 요약"
            templates={templatesData?.templates}
            models={loadedModels}
            // 상태 전달
            selectedModel={selectedModel}
            systemPrompt={systemPrompt}
            originalText={originalText}
            userPrompt={userPrompt}
            streamingText={displayText}
            isStreaming={isStreaming}
            // 핸들러 전달
            onModelChange={setSelectedModel}
            onSystemPromptChange={setSystemPrompt}
            onOriginalTextChange={setOriginalText}
            onUserPromptChange={setUserPrompt}
            onSubmit={isStreaming ? stopSummary : handleSubmit}
            onCancel={handleReset}
        />
    );
};

export default SummaryPage;
