import { useParams } from 'react-router';
import useSummaryTemplatesQuery from '~/features/User/DocSummary/hooks/useSummaryTemplatesQuery';
import Summary from '~/features/User/DocSummary/Summary';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Loading from '~/shared/ui/Loading/Loading';

const SummaryPage = () => {
    const { slug } = useParams();
    const { data: templatesData, isLoading, isError } = useSummaryTemplatesQuery();
    const { data: modelsData, isLoading: modelsLoading, isError: modelsError } = useModelListQuery('summary');
    // const loadedModels = modelsData?.filter(model => model.loaded) || []; // 로드된 모델만 필터링
    const loadedModels = modelsData || []; //summary 전체 모델 필터링 / TODO: 백엔드 수정 필요

    if (isLoading)
        return (
            <Loading
                size="lg"
                variant="gradient_circle" // 또는 "gradient_circle", "default"
                className="fullpage"
            />
        );
    if (isError) return <div>템플릿을 불러올 수 없습니다.</div>;
    return (
        <Summary
            workspaceSlug={slug}
            category="summary"
            leftHeader="텍스트 요약"
            templates={templatesData?.templates}
            models={loadedModels}
        />
    );
};

export default SummaryPage;
