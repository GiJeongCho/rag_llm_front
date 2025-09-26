import classNames from 'classnames/bind';
import type { ServerDocument } from '~/shared/ui/DocumentUpload/UploadList/UploadList';
import styles from './ServerDocumentsList.module.scss';

const cx = classNames.bind(styles);

type Props = {
    documents: ServerDocument[];
    onRemove: (id: string) => void;
    disabled?: boolean;
};

export const ServerDocumentsList = ({ documents, onRemove, disabled }: Props) => {
    if (documents.length === 0) return null;

    return (
        <ul className={cx('file_list')}>
            {documents.map((doc, idx) => (
                <li key={`saved_${idx}`} className={cx('file_row')}>
                    <span className={cx('file_name')}>{doc.title}</span>
                    <span aria-hidden className={cx('file_status', 'dot_success')} />
                    <button type="button" className={cx('file_remove')} onClick={() => doc.id && onRemove(doc.id)} disabled={!!disabled} aria-label="서버 문서 삭제">
                        ✕
                    </button>
                </li>
            ))}
        </ul>
    );
};
