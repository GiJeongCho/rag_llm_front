//Summary, DocGen 공통 마크업
import classNames from 'classnames/bind';
import type { ReactNode } from 'react';
import type { RoutersCommonsSummaryTemplatesTemplateListItemType } from '~/api/api';
import { type ModelListItem } from '~/shared/hooks/useModelListQuery';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import styles from './DocSummary.module.scss';
import { FileUploadSection } from './LeftFormPanel/UploadDocs';
import ResultPanel from './RightResultPanel/ResultPanel';

const cx = classNames.bind(styles);

type SummaryProps = {
    left?: ReactNode;
    right?: ReactNode;
    leftHeader?: ReactNode;
    rightHeader?: ReactNode;
    className?: string;
    workspaceSlug?: string;
    category?: 'summary';
    templates?: RoutersCommonsSummaryTemplatesTemplateListItemType[];
    models?: ModelListItem[];
    // 상태 props
    selectedModel?: ModelListItem | null;
    systemPrompt?: string;
    originalText?: string;
    userPrompt?: string;
    streamingText?: string;
    isStreaming?: boolean;
    // 핸들러 props
    onModelChange?: (model: ModelListItem | null) => void;
    onSystemPromptChange?: (value: string) => void;
    onOriginalTextChange?: (value: string) => void;
    onUserPromptChange?: (value: string) => void;
    onSubmit?: () => void;
    onCancel?: () => void;
};

const Summary = ({
    leftHeader,
    rightHeader,
    className,
    workspaceSlug,
    category,
    templates,
    models = [],
    // 상태
    selectedModel,
    systemPrompt = '',
    originalText = '',
    userPrompt = '',
    streamingText = '',
    isStreaming = false,
    // 핸들러
    onModelChange,
    onSystemPromptChange,
    onOriginalTextChange,
    onUserPromptChange,
    onSubmit,
    onCancel,
}: SummaryProps) => {
    const wrapClass = cx('wrap', className);

    return (
        <section className={wrapClass}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>{leftHeader}</h2>
                    <div className={cx('combobox_primary')}>
                        <SelectModel<ModelListItem>
                            options={models}
                            value={selectedModel || models[0]}
                            onChange={onModelChange || (() => {})}
                            getLabel={m => m.name}
                            getKey={m => m.id}
                            size="md"
                            ariaLabel="모델 선택"
                            disabled={isStreaming}
                        />
                    </div>
                </div>
                <form className={cx('form')} onSubmit={e => e.preventDefault()}>
                    <div className={cx('panel_body')}>
                        <CustomTextArea
                            value={systemPrompt}
                            onChange={onSystemPromptChange}
                            label="시스템 프롬프트"
                            disabled={isStreaming}
                        />
                        <CustomTextArea
                            value={originalText}
                            onChange={onOriginalTextChange}
                            label="텍스트 원문"
                            placeholder="텍스트를 입력하거나 문서를 업로드하세요."
                            disabled={isStreaming}
                        />
                        <CustomInput
                            name="userPrompt"
                            value={userPrompt}
                            onChange={onUserPromptChange}
                            layout="column"
                            label="요약 요청사항"
                            placeholder="요약 요청사항을 입력해주세요."
                            disabled={isStreaming}
                        />
                        <FileUploadSection.Component workspaceSlug={workspaceSlug} />
                        <ActionButtons
                            primaryLabel={isStreaming ? '중단' : '실행하기 →'}
                            onPrimary={onSubmit || (() => {})}
                            onCancel={onCancel || (() => {})}
                            cancelLabel="초기화"
                        />
                    </div>
                </form>
            </div>
            <div className={cx('right')}>
                <div className={cx('panel_header')}>{rightHeader}</div>
                <div className={cx('panel_body')}>
                    <ResultPanel data={streamingText} />
                </div>
            </div>
        </section>
    );
};

export default Summary;
