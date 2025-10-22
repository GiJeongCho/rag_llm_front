import classNames from 'classnames/bind';
import { useParams } from 'react-router';
import useDocGenForm from '~/features/User/DocSummary/hooks/useDocGenForm';
import { TemplateSelector } from '~/features/User/DocSummary/LeftFormPanel/TemplateSelector';
import TemplateVariables from '~/features/User/DocSummary/LeftFormPanel/TemplateVariables';
import { FileUploadSection } from '~/features/User/DocSummary/LeftFormPanel/UploadDocs';
import ResultPanel from '~/features/User/DocSummary/RightResultPanel/ResultPanel';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import Loading from '~/shared/ui/Loading/Loading';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import styles from './DocSummary.module.scss';

const cx = classNames.bind(styles);

/**
 * 🎯 문서 생성 페이지
 * - Hook으로 비즈니스 로직 관리
 * - 마크업 직접 포함 (중간 컴포넌트 제거)
 */
const DocGenPage = () => {
    const { slug } = useParams();

    // 가드: slug 없으면 종료
    if (!slug) return null;

    // 모델 데이터 패칭
    const { data: modelsData, isLoading: modelsLoading, isError: modelsError } = useModelListQuery('doc_gen');
    const loadedModels = modelsData?.filter(model => model.loaded) || [];

    // 폼 상태 및 로직 (Hook 직접 호출)
    const {
        templatesData,
        selectedModel,
        selectedTask,
        selectedTemplate,
        systemPrompt,
        userPrompt,
        variableValues,
        displayText,
        promptId,
        subcategory,
        chatId,
        isStreaming,
        setSelectedModel,
        handleTaskChange,
        handleVariableChange,
        setSystemPrompt,
        setUserPrompt,
        handleSubmit,
        handleReset,
        stopDocGen,
    } = useDocGenForm({ slug, loadedModels });

    // 로딩/에러 처리
    if (modelsLoading) {
        return <Loading size="lg" variant="gradient_circle" className="fullpage" />;
    }

    if (modelsError) return <div>모델을 불러올 수 없습니다.</div>;

    return (
        <div className={cx('wrap')}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>문서 생성</h2>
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
                        <TemplateSelector.Component
                            selectedTask={selectedTask}
                            onTaskChange={handleTaskChange}
                            templates={templatesData?.templates}
                        />
                        <CustomTextArea value={systemPrompt} onChange={setSystemPrompt} label="시스템 프롬프트" />
                        <div>
                            <CustomInput name="userPrompt" value={userPrompt} onChange={setUserPrompt} layout="row" label="유저 프롬프트" />
                            <TemplateVariables
                                template={selectedTemplate}
                                exampleValues={variableValues}
                                onVariableChange={handleVariableChange}
                            />
                        </div>
                        <FileUploadSection.Component workspaceSlug={slug} />

                        <ActionButtons
                            primaryLabel={isStreaming ? '생성 중...' : '실행하기 →'}
                            onPrimary={isStreaming ? stopDocGen : handleSubmit}
                            onCancel={isStreaming ? stopDocGen : handleReset}
                            cancelLabel={isStreaming ? '중지' : '초기화'}
                            primaryDisabled={isStreaming}
                        />
                    </form>
                </div>
            </div>

            <div className={cx('right')}>
                <div className={cx('panel_body')}>
                    <ResultPanel
                        title="문서 생성 결과"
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
