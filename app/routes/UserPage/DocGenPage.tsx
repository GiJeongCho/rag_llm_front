import { useParams } from 'react-router';
import DocGen from '~/features/User/DocSummary/DocGen';
import useDocGenTemplatesQuery from '~/features/User/DocSummary/hooks/useDocGenTemplatesQuery';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Loading from '~/shared/ui/Loading/Loading';

const DocGenPage = () => {
    const { slug } = useParams();
    const { data: templatesData, isLoading: templatesLoading, isError: templatesError } = useDocGenTemplatesQuery();
    const { data: modelsData, isLoading: modelsLoading, isError: modelsError } = useModelListQuery('doc_gen');
    // const loadedModels = modelsData?.filter(model => model.loaded) || []; // 로드된 모델만 필터링
    const loadedModels = modelsData || []; //summary 전체 모델 필터링 / TODO: 백엔드 수정 필요

    console.log('modelsData', modelsData);
    console.log('loadedModels', loadedModels);

    if (templatesLoading || modelsLoading)
        return (
            <Loading
                size="lg"
                variant="gradient_circle" // 또는 "gradient_circle", "default"
                className="fullpage"
            />
        );
    if (templatesError) return <div>템플릿을 불러올 수 없습니다.</div>;
    if (modelsError) return <div>모델을 불러올 수 없습니다.</div>;

    return (
        <DocGen
            workspaceSlug={slug}
            // category="doc_gen"
            leftHeader="문서 생성"
            templates={templatesData?.templates || []}
            models={loadedModels}
        />
    );
};

export default DocGenPage;
