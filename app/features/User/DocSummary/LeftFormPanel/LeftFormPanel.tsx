import { Field, Fieldset, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import type { RoutersCommonsDocGenTemplatesTemplateListItemType } from '~/api/api';
import { useDuplicateUploadResolver } from '~/shared/hooks/useDuplicateUploadResolver';
import { useServerDocuments } from '~/shared/hooks/useServerDocuments';
import { useUploadProcessor } from '~/shared/hooks/useUploadProcessor';
import { ServerDocumentsList } from '~/shared/ui/DocumentUpload/ServerDocumentsList/ServerDocumentsList';
import { UploadList } from '~/shared/ui/DocumentUpload/UploadList/UploadList';
import Dropzone from '~/shared/ui/Dropzone/Dropzone';
import styles from './LeftFormPanel.module.scss';

const cx = classNames.bind(styles);

// 1. 프롬프트 템플릿 선택 컴포넌트
type TaskSelectorProps = {
    selectedTask?: string;
    onTaskChange?: (task: string) => void;
    templates?: RoutersCommonsDocGenTemplatesTemplateListItemType[];
    className?: string;
};

// 템플릿 이름을 한글로 변환하는 매핑 함수
const getKoreanTaskName = (englishName: string): string => {
    const taskNameMap: Record<string, string> = {
        report: '보고서',
        meeting: '회의록',
        business_trip: '출장 보고서',
    };

    return taskNameMap[englishName] || englishName;
};

// TaskSelector 수정
class TaskSelector {
    static Component = ({ selectedTask = '회의록', onTaskChange, templates, className }: TaskSelectorProps) => {
        const tasks = templates?.map(template => template.name) || ['커스텀 프롬프트', '회의록'];

        return (
            <Fieldset className={cx('group', className)}>
                <legend className={cx('group_title')}>양식 선택</legend>
                <ul className={cx('pill_nav')} role="tablist">
                    {tasks.map(task => (
                        <li key={task} className={cx('pill_item')}>
                            <button
                                type="button"
                                className={cx('pill_btn', { active: selectedTask === task })}
                                onClick={() => onTaskChange?.(task)}>
                                {getKoreanTaskName(task)}
                            </button>
                        </li>
                    ))}
                </ul>
            </Fieldset>
        );
    };
}

type FileUploadSectionProps = {
    workspaceSlug?: string;
    className?: string;
};

// 5. 파일 업로드 섹션 컴포넌트
class FileUploadSection {
    static Component = ({ workspaceSlug, className }: FileUploadSectionProps) => {
        const { items, isUploading, processFiles, removeItem } = useUploadProcessor(workspaceSlug, true);
        const { documents, removeServerDocument, isDeleting } = useServerDocuments(workspaceSlug, true);

        const titles = documents.map(d => d.title);
        const handleFiles = useDuplicateUploadResolver(titles, processFiles, {
            message: '같은 제목의 문서가 이미 존재합니다.\n이름을 변경하여 업로드하시겠습니까?',
        });
        const hasPendingOrError = items.some(it => it.status !== 'success');

        return (
            <Field className={cx('group', className)}>
                <Label className={cx('group_title')}>파일 업로드</Label>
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
export { FileUploadSection, TaskSelector };
