import classNames from 'classnames/bind';
import { useParams } from 'react-router';
import {
    getSelectedTemplate,
    useDocGenReset,
    useDocGenSubmit,
    useSelectedTemplate as usePromptId,
    useSelectedModel,
    useSelectedTask,
    useSystemPrompt,
    useTaskChangeHandler,
    useUserPrompt,
    useVariableValues,
} from '~/features/User/DocSummary/hooks/useDocGenForm';
import useDocGenStreamManager from '~/features/User/DocSummary/hooks/useDocGenStreamManager';
import useDocGenTemplatesQuery from '~/features/User/DocSummary/hooks/useDocGenTemplatesQuery';
import { TemplateSelector } from '~/features/User/DocSummary/LeftFormPanel/TemplateSelector';
import TemplateVariables from '~/features/User/DocSummary/LeftFormPanel/TemplateVariables';
import { FileUploadSection } from '~/features/User/DocSummary/LeftFormPanel/UploadDocs';
import ResultPanel from '~/features/User/DocSummary/RightResultPanel/ResultPanel';
import { useServerDocuments } from '~/shared/hooks/useDocumentsHooks/useServerDocuments';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import Loading from '~/shared/ui/Loading/Loading';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import styles from './DocSummary.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

/**
 * 🎯 문서 생성 페이지
 * - Hook으로 비즈니스 로직 관리
 * - 마크업 직접 포함 (중간 컴포넌트 제거)
 */
const DocGenPage = () => {
    const { slug } = useParams();
    const { tx } = useI18n();
    if (!slug) return null;
    const { data: modelsData, isLoading: modelsLoading } = useModelListQuery('doc_gen');
    const loadedModels = modelsData?.filter(model => model.loaded) || [];
    const [selectedModel, setSelectedModel] = useSelectedModel(loadedModels);
    const { data: templatesData, isLoading: templatesLoading } = useDocGenTemplatesQuery();
    const [promptId, setPromptId] = usePromptId(templatesData?.templates);
    const [selectedTask, setSelectedTask] = useSelectedTask();
    const selectedTemplate = getSelectedTemplate(templatesData?.templates, selectedTask);
    const [systemPrompt, setSystemPrompt] = useSystemPrompt();
    const [userPrompt, setUserPrompt] = useUserPrompt();
    const { variableValues, setVariableValues, handleVariableChange } = useVariableValues();

    const { handleTaskChange } = useTaskChangeHandler({
        templates: templatesData?.templates,
        setSelectedTask,
        setSystemPrompt,
        setUserPrompt,
        setVariableValues,
    }); // 태스크 변경 핸들러
    
    const { displayText, chatId, isStreaming, startDocGen, stopDocGen, reset } = useDocGenStreamManager({ slug }); // 스트리밍
    const { documents, removeServerDocument } = useServerDocuments(slug, true); // 문서
    const { handleSubmit } = useDocGenSubmit({
        selectedModel,
        selectedTemplate,
        systemPrompt,
        userPrompt,
        variableValues,
        startDocGen,
    }); //제출
    const { handleReset } = useDocGenReset({
        isStreaming,
        stopDocGen,
        setSystemPrompt,
        setUserPrompt,
        setVariableValues,
        reset,
        documents,
        removeServerDocument,
    }); // 리셋
    const subcategory = selectedTemplate?.name as 'report' | 'business_trip' | 'meeting' | undefined;

    // 로딩/에러 처리
    if (modelsLoading || templatesLoading) {
        return <Loading size="lg" variant="gradient_circle" className="fullpage" />;
    }

    // if (modelsError) return <div>모델을 불러올 수 없습니다.</div>;

    return (
        <div className={cx('wrap')}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>{tx('문서 생성', 'Document generation')}</h2>
                    <div className={cx('combobox_primary')}>
                        <SelectModel
                            options={loadedModels}
                            value={selectedModel || loadedModels[0]}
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
                        <TemplateSelector.Component selectedTask={selectedTask} onTaskChange={handleTaskChange} templates={templatesData?.templates} />
                        <CustomTextArea value={systemPrompt} onChange={setSystemPrompt} label={tx('시스템 프롬프트', 'System prompt')} />
                        <div>
                            <CustomInput name="userPrompt" value={userPrompt} onChange={setUserPrompt} layout="row" label={tx('유저 프롬프트', 'User prompt')} />
                            <TemplateVariables template={selectedTemplate} exampleValues={variableValues} onVariableChange={handleVariableChange} />
                        </div>
                        <FileUploadSection.Component workspaceSlug={slug} />

                        <ActionButtons
                            primaryLabel={isStreaming ? tx('생성 중...', 'Generating...') : tx('실행하기 →', 'Run →')}
                            onPrimary={isStreaming ? stopDocGen : handleSubmit}
                            onCancel={isStreaming ? stopDocGen : handleReset}
                            cancelLabel={isStreaming ? tx('중지', 'Stop') : tx('초기화', 'Reset')}
                            primaryDisabled={isStreaming}
                        />
                    </form>
                </div>
            </div>

            <div className={cx('right')}>
                <div className={cx('panel_body')}>
                    <ResultPanel
                        title={tx('문서 생성 결과', 'Document generation result')}
                        data={displayText}
                        slug={slug}
                        category="doc_gen"
                        chatId={chatId}
                        promptId={promptId}
                        modelName={selectedModel?.name}
                        isStreaming={isStreaming}
                        subcategory={subcategory}
                    />
                </div>
            </div>
        </div>
    );
};

export default DocGenPage;
