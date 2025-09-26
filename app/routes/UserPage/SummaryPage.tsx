import { useParams } from 'react-router';
import useSummaryTemplatesQuery from '~/features/User/DocSummary/hooks/useSummaryTemplatesQuery';
import Summary from '~/features/User/DocSummary/Summary';
import Loading from '~/shared/ui/Loading/Loading';

const SummaryPage = () => {
    const { slug } = useParams();
    const { data: templatesData, isLoading, isError } = useSummaryTemplatesQuery();

    if (isLoading)
        return (
            <Loading
                size="lg"
                variant="gradient_circle" // 또는 "gradient_circle", "default"
                className="fullpage"
            />
        );
    if (isError) return <div>템플릿을 불러올 수 없습니다.</div>;
    return <Summary workspaceSlug={slug} category="summary" leftHeader={<h2>텍스트 요약</h2>} templates={templatesData?.templates} />;
};

export default SummaryPage;
