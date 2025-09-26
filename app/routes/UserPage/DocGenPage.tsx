import { useParams } from 'react-router';
import DocGen from '~/features/User/DocSummary/DocGen';
import useDocGenTemplatesQuery from '~/features/User/DocSummary/hooks/useDocGenTemplatesQuery';
import Loading from '~/shared/ui/Loading/Loading';

const DocGenPage = () => {
    const { slug } = useParams();
    const { data: templatesData, isLoading, isError } = useDocGenTemplatesQuery();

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
        <DocGen workspaceSlug={slug} category="doc_gen" leftHeader="문서 생성" templates={templatesData?.templates || []} />
    );
};

export default DocGenPage;
