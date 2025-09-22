import { useParams } from "react-router";
import DocSummary from "~/features/User/DocSummary/DocSummary";

const SummaryPage = () => {
  const { slug } = useParams();
  return (
    <DocSummary
      workspaceSlug={slug}
      category="summary"
      leftHeader={<h2>요약 결과</h2>}
    />
  );
};

export default SummaryPage;
