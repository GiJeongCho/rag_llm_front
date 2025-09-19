import { useParams } from "react-router";
import DocSummary from "~/features/User/DocSummary/DocSummary";
import useWorkspaceChatQuery from "~/features/User/QA/hooks/useWorkspaceChatQuery";
import Loading from "~/shared/ui/Loading/Loading";

const DocGenPage = () => {
  const { slug } = useParams();

  return (
    <DocSummary
      workspaceSlug={slug}
      category="doc_gen"
      leftHeader={<h2>문서 생성</h2>}
    />
  );
};

export default DocGenPage;
