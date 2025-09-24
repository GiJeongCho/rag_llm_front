import { useParams } from 'react-router';
import DocGen from '~/features/User/DocSummary/DocGen';
import useDocGenTemplatesQuery from '~/features/User/DocSummary/hooks/useDocGenTemplatesQuery';

const DocGenPage = () => {
    const { slug } = useParams();
    const { data: templatesData, isLoading, isError } = useDocGenTemplatesQuery();

    if (isLoading) return <div>로딩 중...</div>;
    if (isError) return <div>템플릿을 불러올 수 없습니다.</div>;

    return <DocGen workspaceSlug={slug} category="doc_gen" leftHeader={<h2>문서 생성</h2>} templates={templatesData?.templates || []} />;
};

export default DocGenPage;
