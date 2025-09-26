//Summary, DocGen 공통 마크업
import classNames from 'classnames/bind';
import { useState, type ReactNode } from 'react';
import type { RoutersCommonsSummaryTemplatesTemplateListItemType } from '~/api/api';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import styles from './DocSummary.module.scss';
import { FileUploadSection } from './LeftFormPanel/LeftFormPanel';
import ResultPanel from './RightResultPanel/ResultPanel';

const cx = classNames.bind(styles);

type DocSummaryProps = {
    left?: ReactNode;
    right?: ReactNode;
    leftHeader?: ReactNode;
    rightHeader?: ReactNode;
    className?: string;
    workspaceSlug?: string;
    category?: 'summary';
    onSubmit?: () => void;
    onCancel?: () => void;
    templates?: RoutersCommonsSummaryTemplatesTemplateListItemType[];
};

type ModelOption = { id: number; name: string };

const models: ModelOption[] = [
    { id: 1, name: 'qwen2.5-7b-summary' },
    { id: 2, name: 'gpt-oss-20b-summary' },
    { id: 3, name: 'gemma3-summary' },
];

const DocSummary = ({
    leftHeader,
    rightHeader,
    className,
    workspaceSlug,
    category,
    templates,
    onSubmit,
    onCancel,
}: DocSummaryProps) => {
    const [selectedModel, setSelectedModel] = useState<ModelOption>(models[0]);
    const wrapClass = cx('wrap', className);

    const systemPrompt = templates?.[0].system_prompt;
    const promptLabel = templates?.[0].name;

    return (
        <section className={wrapClass}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>{leftHeader}</h2>
                    <div className={cx('combobox_primary')}>
                        <SelectModel<ModelOption>
                            options={models}
                            value={selectedModel}
                            onChange={v => setSelectedModel(v ?? models[0])}
                            getLabel={m => m.name}
                            getKey={m => m.id}
                            size="sm"
                            ariaLabel="Model"
                        />
                    </div>
                </div>
                <form className={cx('form')} onSubmit={e => e.preventDefault()}>
                    <div className={cx('panel_body')}>
                        {/* 리스트중 가장 첫번째 내용 출력 */}
                        <CustomTextArea value={systemPrompt} label="시스템 프롬프트" />
                        <CustomTextArea label="텍스트 원문" placeholder="텍스트를 입력하거나 문서를 업로드하세요." />
                        <CustomInput
                            name="userPrompt"
                            layout="column"
                            label="요약 요청사항"
                            placeholder="요약 요청사항을 입력해주세요."
                        />
                        <FileUploadSection.Component workspaceSlug={workspaceSlug} />
                        <ActionButtons
                            primaryLabel="실행하기 →"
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
                    <ResultPanel />
                </div>
            </div>
        </section>
    );
};

export default DocSummary;
