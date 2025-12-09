import { Field, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import { useServerDocuments } from '~/shared/hooks/useDocumentsHooks/useServerDocuments';
import { useUploadProcessor } from '~/shared/hooks/useDocumentsHooks/useUploadProcessor';
import { useDuplicateUploadResolver } from '~/shared/hooks/useDuplicateUploadResolver';
import { ServerDocumentsList } from '~/shared/ui/DocumentUpload/ServerDocumentsList/ServerDocumentsList';
import { UploadList } from '~/shared/ui/DocumentUpload/UploadList/UploadList';
import Dropzone from '~/shared/ui/Dropzone/Dropzone';
import styles from './LeftFormPanel.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type FileUploadSectionProps = {
    workspaceSlug?: string;
    className?: string;
};

// 5. 파일 업로드 섹션 컴포넌트
class FileUploadSection {
    static Component = ({ workspaceSlug, className }: FileUploadSectionProps) => {
        const { tx } = useI18n();
        const { items, isUploading, processFiles, removeItem } = useUploadProcessor(workspaceSlug, true);
        const { documents, removeServerDocument, isDeleting } = useServerDocuments(workspaceSlug, true);

        const titles = documents.map(d => d.title);
        const handleFiles = useDuplicateUploadResolver(titles, processFiles, {
            message: tx('같은 제목의 문서가 이미 존재합니다.\n이름을 변경하여 업로드하시겠습니까?', 'A document with the same title already exists. Would you like to rename and upload it?'),
        });
        const hasPendingOrError = items.some(it => it.status !== 'success');

        return (
            <Field className={cx('group', className)}>
                <Label className={cx('group_title')}>{tx('파일 업로드', 'Upload files')}</Label>
                <Dropzone onFiles={handleFiles} multiple={true} activeClassName={cx('drag_active')} disabled={isUploading} />
                {hasPendingOrError && (
                    <UploadList items={items} onRemove={removeItem} disabled={isUploading} className={cx('uploaded_list')} />
                )}
                {documents.length > 0 && (
                    <ServerDocumentsList documents={documents} onRemove={removeServerDocument} disabled={isDeleting} />
                )}
            </Field>
        );
    };
}

// 개별 컴포넌트들도 export (필요시 외부에서 개별 사용 가능)
export { FileUploadSection };
