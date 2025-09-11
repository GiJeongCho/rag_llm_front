import Modal from "~/shared/ui/Modal/Modal";
import Dropzone from "~/shared/ui/Dropzone/Dropzone";
import ActionButtons from "~/shared/ui/Button/ActionButtons";
import classNames from "classnames/bind";
import styles from "./QAUploadDocumentsModal.module.scss";
import { useUploadProcessor } from "./hooks/useUploadProcessor";
import { useServerDocuments } from "./hooks/useServerDocuments";
import { UploadList } from "./UploadedList/UploadedList";
import { ServerDocumentsList } from "./ServerDocumentsList/ServerDocumentsList";

const cx = classNames.bind(styles);

type UploadDocumentsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  workspaceSlug?: string;
};

const UploadDocumentsModal = ({
  isOpen,
  onClose,
  workspaceSlug,
}: UploadDocumentsModalProps) => {
  const { items, isUploading, processFiles, removeItem, reset } =
    useUploadProcessor(workspaceSlug, isOpen);

  const { documents, removeServerDocument, isDeleting } = useServerDocuments(
    workspaceSlug,
    isOpen
  );

  const handleClose = () => {
    reset();
    onClose();
  };

  const hasPendingOrError = items.some((it) => it.status !== "success");

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="문서 업로드"
      subtitle="원하는 파일을 선택하고 업로드하세요."
      size="md"
    >
      <div className={cx("upload_modal")}>
        <Dropzone
          onFiles={processFiles}
          multiple={true}
          activeClassName={cx("drag_active")}
          disabled={isUploading}
        />

        <div className={cx("file_list_container")}>
          {hasPendingOrError && (
            <UploadList items={items} onRemove={removeItem} />
          )}
          {documents.length > 0 && (
            <ServerDocumentsList
              documents={documents}
              onRemove={removeServerDocument}
              disabled={isDeleting}
            />
          )}
        </div>

        <ActionButtons primaryLabel="닫기" onPrimary={handleClose} />
      </div>
    </Modal>
  );
};

export default UploadDocumentsModal;

// import { useCallback, useMemo, useRef, useState } from "react";
// import classNames from "classnames/bind";
// import Modal from "~/shared/ui/Modal/Modal";
// import useFileUploadMutation from "~/features/User/Chat/hooks/useFileUploadMutation";
// import Dropzone from "~/shared/ui/Dropzone/Dropzone";
// import styles from "./QAUploadDocumentsModal.module.scss";
// import ActionButtons from "~/shared/ui/Button/ActionButtons";
// import { useQueryClient } from "@tanstack/react-query";
// import useWorkspaceDocumentsQuery from "~/shared/hooks/useUploadedDocumentsQuery";
// import useDeleteUserDocumentsMutation from "~/features/User/Chat/hooks/useDeleteUserDocumentsMutation";

// const cx = classNames.bind(styles);

// type UploadItem = {
//   id: string;
//   file: File;
//   name: string;
//   status: "ready" | "uploading" | "success" | "error";
// };

// type UploadDocumentsModalProps = {
//   isOpen: boolean;
//   onClose: () => void;
//   workspaceSlug?: string;
// };

// const UploadDocumentsModal = ({
//   isOpen,
//   onClose,
//   workspaceSlug,
// }: UploadDocumentsModalProps) => {
//   const [items, setItems] = useState<UploadItem[]>([]);
//   const queryClient = useQueryClient();
//   const { data: documents = [] } = useWorkspaceDocumentsQuery(
//     workspaceSlug,
//     isOpen
//   );
//   const deleteMutation = useDeleteUserDocumentsMutation();

//   const mutation = useFileUploadMutation(
//     useMemo(() => {
//       if (workspaceSlug) return { defaultWorkspaces: [workspaceSlug] };
//       return { defaultWorkspaces: null };
//     }, [workspaceSlug]),
//     {
//       onSuccess: () => {
//         queryClient.invalidateQueries({
//           queryKey: ["get-workspace-documents", workspaceSlug],
//         });
//       },
//     }
//   );

//   const processFiles = useCallback(
//     (files: File[]) => {
//       if (!files || files.length === 0) return;

//       const next: UploadItem[] = [];
//       let i = 0;
//       while (i < files.length) {
//         const f = files[i];
//         if (f) {
//           next.push({
//             id: `${Date.now()}_${i}_${f.name}`,
//             file: f,
//             name: f.name,
//             status: "ready",
//           });
//         }
//         i = i + 1;
//       }

//       // 1) 이전 성공 카드 제거 후 이번 배치 추가
//       setItems((prev) => {
//         const base = prev.filter((p) => p.status !== "success");
//         return base.concat(next);
//       });

//       const targetIds = new Set(next.map((n) => n.id));

//       // 2) 이번 배치만 uploading 전환
//       setItems((prev) =>
//         prev.map((p) =>
//           targetIds.has(p.id) ? { ...p, status: "uploading" } : p
//         )
//       );

//       // 3) 배치 업로드 1회 호출
//       mutation.mutate(
//         { files: next.map((n) => n.file) },
//         {
//           onSuccess: () => {
//             setItems((prev) =>
//               prev.map((p) =>
//                 targetIds.has(p.id) ? { ...p, status: "success" } : p
//               )
//             );
//             if (workspaceSlug) {
//               queryClient.invalidateQueries({
//                 queryKey: ["get-workspace-documents", workspaceSlug],
//               });
//             }
//           },
//           onError: () => {
//             setItems((prev) =>
//               prev.map((p) =>
//                 targetIds.has(p.id) ? { ...p, status: "error" } : p
//               )
//             );
//           },
//         }
//       );
//     },
//     [mutation, queryClient, workspaceSlug]
//   );

//   const removeItem = (id: string) => {
//     setItems((prev) => prev.filter((p) => p.id !== id));
//   };

//   const removeServerDocument = (id: string, workspaceSlug: string) => {
//     if (!workspaceSlug && !id) return;
//     deleteMutation.mutate(
//       {
//         docIds: [id],
//         workspaceSlug,
//         dryRun: false,
//       },
//       {
//         onSuccess: () => {
//           console.log(
//             "Delete Success \nId :",
//             id,
//             "\nworkspaceSlug :",
//             workspaceSlug
//           );
//           queryClient.invalidateQueries({
//             queryKey: ["get-workspace-documents", workspaceSlug],
//           });
//         },
//       }
//     );
//   };

//   const handleClose = () => {
//     setItems([]);
//     onClose();
//   };
//   const isUploading =
//     mutation.isPending || items.some((it) => it.status === "uploading");

//   return (
//     <Modal
//       isOpen={isOpen}
//       onClose={handleClose}
//       title="문서 업로드"
//       subtitle="원하는 파일을 선택하고 업로드하세요."
//       size="md"
//     >
//       <div className={cx("upload_modal")}>
//         <Dropzone
//           onFiles={processFiles}
//           multiple={true}
//           activeClassName={cx("drag_active")}
//           disabled={isUploading}
//         />

//         <div className={cx("file_list_container")}>
//           {items.some((it) => it.status !== "success") && (
//             <ul className={cx("file_list")}>
//               {items.map((item) => {
//                 const dotFlags = {
//                   dot_uploading: item.status === "uploading",
//                   dot_error: item.status === "error",
//                 };
//                 return (
//                   <li key={item.id} className={cx("file_row")}>
//                     <span className={cx("file_name")}>{item.name}</span>
//                     <span aria-hidden className={cx("file_status", dotFlags)} />
//                     <button
//                       type="button"
//                       className={cx("file_remove")}
//                       onClick={() => removeItem(item.id)}
//                       aria-label="서버 문서 삭제"
//                     >
//                       ✕
//                     </button>
//                   </li>
//                 );
//               })}
//             </ul>
//           )}
//           {documents.length > 0 && (
//             <ul className={cx("file_list")}>
//               {documents.map((doc, idx) => {
//                 const dotClass = "dot_success";
//                 // console.log("Doc", doc);
//                 return (
//                   <li key={`saved_${idx}`} className={cx("file_row")}>
//                     <span className={cx("file_name")}>{doc.title}</span>
//                     <span className={cx("file_status", dotClass)} />
//                     <button
//                       type="button"
//                       className={cx("file_remove")}
//                       onClick={() =>
//                         removeServerDocument(
//                           doc.id as string,
//                           workspaceSlug as string
//                         )
//                       }
//                       disabled={deleteMutation.isPending}
//                       aria-label="서버 문서 삭제"
//                     >
//                       ✕
//                     </button>
//                   </li>
//                 );
//               })}
//             </ul>
//           )}
//         </div>

//         <ActionButtons primaryLabel="닫기" onPrimary={handleClose} />
//       </div>
//     </Modal>
//   );
// };

// export default UploadDocumentsModal;
