//Summary, DocGen 공통 마크업
import classNames from 'classnames/bind';
import { useState, type ReactNode } from 'react';
import type { RoutersUsersDocGenTemplatesTemplateListItemType } from '~/api/api';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import styles from './DocSummary.module.scss';
import { FileUploadSection, TaskSelector } from './LeftFormPanel/LeftFormPanel';
import ResultPanel from './RightResultPanel/ResultPanel';

const cx = classNames.bind(styles);

type DocGenProps = {
    category?: string;
    leftHeader?: ReactNode;
    rightHeader?: ReactNode;
    className?: string;
    workspaceSlug?: string;
    onSubmit?: () => void;
    onCancel?: () => void;
    templates?: RoutersUsersDocGenTemplatesTemplateListItemType[];
};

type ModelOption = { id: number; name: string };

const models: ModelOption[] = [
    { id: 1, name: 'qwen2.5-7b-docgen' },
    { id: 2, name: 'gpt-oss-20b-docgen' },
    { id: 3, name: 'gemma3-docgen' },
];

const DocGen = ({
    category = 'doc_gen',
    leftHeader = '문서 생성',
    rightHeader = '생성 결과',
    className,
    workspaceSlug,
    onSubmit,
    onCancel,
    templates,
}: DocGenProps) => {
    const wrapClass = cx('wrap', className);
    const [selectedModel, setSelectedModel] = useState<ModelOption>(models[0]);
    const [selectedTask, setSelectedTask] = useState<string>('');
    const [systemPrompt, setSystemPrompt] = useState<string>('');
    const [subPrompt, setSubPrompt] = useState<string>('');
    const [content, setContent] = useState<string>('');

    // 선택된 템플릿 찾기
    const selectedTemplate = templates?.find(template => template.name === selectedTask);

    // 템플릿의 variables로 동적 상태 생성
    const [variableValues, setVariableValues] = useState<Record<string, string>>({});

    // 템플릿이 변경될 때 변수 상태 초기화
    const handleTaskChange = (taskName: string) => {
        setSelectedTask(taskName);
        const template = templates?.find(t => t.name === taskName);

        // 선택된 템플릿의 content와 sub_content를 프롬프트에 설정
        if (template) {
            setSystemPrompt(template.content || '');
            setSubPrompt(template.sub_content || '');

            // variables 초기화
            if (template.variables) {
                const initialValues = template.variables.reduce(
                    (acc, variable) => {
                        acc[variable.key] = variable.value || '';
                        return acc;
                    },
                    {} as Record<string, string>
                );
                setVariableValues(initialValues);
            } else {
                setVariableValues({});
            }
        }
    };
    console.log(selectedTemplate);

    // 변수 값 변경 핸들러
    const handleVariableChange = (key: string, value: string) => {
        setVariableValues(prev => ({
            ...prev,
            [key]: value,
        }));
    };

    return (
        <section className={wrapClass}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h3 className={cx('panel_header')}>{leftHeader}</h3>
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
                <div className={cx('panel_body')}>
                    <form className={cx('form')} onSubmit={e => e.preventDefault()}>
                        <TaskSelector.Component selectedTask={selectedTask} onTaskChange={handleTaskChange} templates={templates} />
                        {selectedTemplate && (
                            <>
                                <CustomTextArea value={systemPrompt} onChange={setSystemPrompt} label="시스템 프롬프트" />
                                {selectedTemplate.sub_content && (
                                    <CustomTextArea value={subPrompt} onChange={setSubPrompt} label="상세 지침" />
                                )}
                                {selectedTemplate?.variables && (
                                    <div className={cx('row', 'cols2')}>
                                        {selectedTemplate.variables.map(v => (
                                            <CustomInput
                                                key={v.key}
                                                name={v.key}
                                                type={v.type === 'datetime' ? 'date' : 'text'}
                                                label={v.key || ''}
                                                placeholder={v.description || ''}
                                                defaultValue={variableValues[v.key] || ''}
                                                onChange={value => handleVariableChange(v.key, value)}
                                                layout="row"
                                            />
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                        <CustomTextArea
                            value={content}
                            onChange={setContent}
                            label="요청사항 입력"
                            placeholder="건물 신축 A사업 설계 변경 및 건축 디자인 벤치마킹을 위한 회의록"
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
                {/* <div className={cx('panel_header')}>{rightHeader}</div> */}
                <div className={cx('panel_body')}>
                    <ResultPanel />
                </div>
            </div>
        </section>
    );
};

export default DocGen;
