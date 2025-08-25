import { useParams } from "react-router";
import useWorkspaceChatQuery from "~/features/Workspace/hooks/useWorkspaceChatQuery";
import ThreadChats from "~/features/Workspace/ui/ThreadChat/ThreadChat";



const ThreadChatsRoute = () => {
  const { slug, threadSlug } = useParams();
  if (!slug || !threadSlug) {
    return <div style={{ padding: 16 }}>유효하지않은 경로로 접근하였습니다.</div>;
  }
  const { data, isLoading, isError } = useWorkspaceChatQuery(
    slug as string,
    threadSlug as string
  );
  if (isLoading) return <div style={{ padding: 16 }}>로딩 중...</div>;
  if (isError)
    return <div style={{ padding: 16 }}>채팅을 불러오지 못했습니다.</div>;

  const chats = Array.isArray(data) ? data : [];
  return <ThreadChats chats={chats} threadTitle={threadSlug} />;
};

export default ThreadChatsRoute;
