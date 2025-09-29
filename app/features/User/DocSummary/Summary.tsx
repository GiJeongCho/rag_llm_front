//Summary, DocGen 공통 마크업
import classNames from 'classnames/bind';
import { useState, type ReactNode } from 'react';
import type { RoutersCommonsSummaryTemplatesTemplateListItemType } from '~/api/api';
import { type ModelListItem } from '~/shared/hooks/useModelListQuery';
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
    models?: ModelListItem[];
};

const DocSummary = ({
    leftHeader,
    rightHeader,
    className,
    workspaceSlug,
    category,
    templates,
    onSubmit,
    onCancel,
    models = [],
}: DocSummaryProps) => {
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(models[0] || null);
    const wrapClass = cx('wrap', className);

    const systemPrompt = templates?.[0].system_prompt;
    const promptLabel = templates?.[0].name;

    return (
        <section className={wrapClass}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>{leftHeader}</h2>
                    <div className={cx('combobox_primary')}>
                        <SelectModel<ModelListItem>
                            options={models}
                            value={selectedModel || models[0]}
                            onChange={v => setSelectedModel(v)}
                            getLabel={m => m?.name || ''}
                            getKey={m => m?.name || ''}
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
                        <CustomInput name="userPrompt" layout="column" label="요약 요청사항" placeholder="요약 요청사항을 입력해주세요." />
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
