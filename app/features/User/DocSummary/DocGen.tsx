import classNames from 'classnames/bind';
import { useState, type ReactNode } from 'react';
import type { RoutersCommonsDocGenTemplatesTemplateListItemType } from '~/api/api';
import { type ModelListItem } from '~/shared/hooks/useModelListQuery';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import styles from './DocSummary.module.scss';
import { useTemplateManager } from './hooks/useTemplateManager';
import { TemplateSelector } from './LeftFormPanel/TemplateSelector';
import TemplateVariables from './LeftFormPanel/TemplateVariables';
import { FileUploadSection } from './LeftFormPanel/UploadDocs';
import ResultPanel from './RightResultPanel/ResultPanel';

const cx = classNames.bind(styles);

type DocGenProps = {
    leftHeader?: ReactNode;
    rightHeader?: ReactNode;
    className?: string;
    workspaceSlug?: string;
    onSubmit?: () => void;
    onCancel?: () => void;
    templates?: RoutersCommonsDocGenTemplatesTemplateListItemType[];
    models?: ModelListItem[];
};

const DocGen = ({ leftHeader = '문서 생성', className, workspaceSlug, onSubmit, onCancel, templates, models = [] }: DocGenProps) => {
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(models[0] || null);

    const {
        selectedTask,
        selectedTemplate,
        systemPrompt,
        userPrompt,
        variableValues,
        handleTaskChange,
        handleVariableChange,
        setSystemPrompt,
        setUserPrompt,
    } = useTemplateManager({ templates });
    console.log('selectedModel', selectedModel);

    return (
        <section className={cx('wrap', className)}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>{leftHeader}</h2>
                    <div className={cx('combobox_primary')}>
                        <SelectModel<ModelListItem>
                            options={models}
                            value={selectedModel || models[0]}
                            onChange={setSelectedModel}
                            getLabel={m => m?.name || ''}
                            getKey={m => m?.id || ''}
                            size="sm"
                            ariaLabel="Model"
                        />
                    </div>
                </div>
                <div className={cx('panel_body')}>
                    <form className={cx('form')} onSubmit={e => e.preventDefault()}>
                        <TemplateSelector.Component selectedTask={selectedTask} onTaskChange={handleTaskChange} templates={templates} />
                        <CustomTextArea
                            value={systemPrompt}
                            onChange={setSystemPrompt}
                            label="시스템 프롬프트"
                            placeholder="시스템 프롬프트를 입력하세요"
                        />

                        <TemplateVariables
                            template={selectedTemplate}
                            variableValues={variableValues}
                            onVariableChange={handleVariableChange}
                        />

                        <FileUploadSection.Component workspaceSlug={workspaceSlug} />

                        <ActionButtons
                            primaryLabel="실행하기 →"
                            onPrimary={onSubmit || (() => {})}
                            onCancel={onCancel || (() => {})}
                            cancelLabel="초기화"
                        />
                    </form>
                </div>
            </div>

            <div className={cx('right')}>
                <div className={cx('panel_body')}>
                    <ResultPanel />
                </div>
            </div>
        </section>
    );
};

export default DocGen;
