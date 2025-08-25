import { useMutation } from "@tanstack/react-query";
import api from "~/shared/api";

const useStreamChatMutation = () => {
    return useMutation({
        mutationKey: ["stream-chat"],
        mutationFn: () => 
            api.v1.streamChatQaEndpointV1WorkspaceSlugThreadThreadSlugStreamChatPost().then(res => 
                res.data.workspace.filter(workspace => workspace.category ==="qa")
            )
    
  });
}