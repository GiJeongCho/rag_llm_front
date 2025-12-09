import classNames from 'classnames/bind';
import { useParams } from 'react-router';
import useSummaryForm from '~/features/User/DocSummary/hooks/useSummaryForm';
import { FileUploadSection } from '~/features/User/DocSummary/LeftFormPanel/UploadDocs';
import ResultPanel from '~/features/User/DocSummary/RightResultPanel/ResultPanel';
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
 * 🎯 텍스트 요약 페이지
 * - Hook으로 비즈니스 로직 관리
 * - 마크업 직접 포함 (중간 컴포넌트 제거)
 */
const SummaryPage = () => {
    const { tx } = useI18n();

    const { slug } = useParams();

    // 가드: slug 없으면 종료
    if (!slug) return null;

    // 모델 데이터 패칭
    const { data: modelsData, isLoading: modelsLoading, isError: modelsError } = useModelListQuery('summary');
    const loadedModels = modelsData?.filter(model => model.loaded) || [];

    // 폼 상태 및 로직 (Hook 직접 호출)
    const {
        selectedModel,
        systemPrompt,
        originalText,
        userPrompt,
        promptId,
        displayText,
        chatId,
        isStreaming,
        setSelectedModel,
        setSystemPrompt,
        setOriginalText,
        setUserPrompt,
        handleSubmit,
        stopSummary,
    } = useSummaryForm({ slug, loadedModels });

    // 로딩/에러 처리
    if (modelsLoading) {
        return <Loading size="md" variant="gradient_circle" className="fullpage" />;
    }

    if (modelsError) return <div>{tx('모델을 불러올 수 없습니다.', 'Failed to load models.')}</div>;

    return (
        <section className={cx('wrap')}>
            <div className={cx('left')}>
                <div className={cx('header')}>
                    <h2 className={cx('panel_header')}>{tx('문서 요약', 'Document summarization')}</h2>
                    <div className={cx('combobox_primary')}>
                        <SelectModel
                            options={loadedModels}
                            value={selectedModel || loadedModels[0]}
                            onChange={setSelectedModel}
                            getLabel={m => m.name}
                            getKey={m => m.id}
                            size="md"
                            ariaLabel={tx('모델 선택', 'Select model')}
                            disabled={isStreaming}
                        />
                    </div>
                </div>
                <form className={cx('form')} onSubmit={e => e.preventDefault()}>
                    <div className={cx('panel_body')}>
                        <CustomTextArea value={systemPrompt} onChange={setSystemPrompt} label={tx('시스템 프롬프트', 'System prompt')} disabled={isStreaming} />
                        <CustomTextArea
                            value={originalText}
                            onChange={setOriginalText}
                            label={tx('텍스트 원문', 'Source text')}
                            placeholder={tx('텍스트를 입력하거나 문서를 업로드하세요.', 'Enter text or upload a document.')}
                            disabled={isStreaming}
                        />
                        <CustomInput
                            name="userPrompt"
                            value={userPrompt}
                            onChange={setUserPrompt}
                            layout="column"
                            label={tx('요약 요청사항', 'Summary instructions')}
                            placeholder={tx('요약 요청사항을 입력해주세요.', 'Enter instructions for summarization.')}
                            disabled={isStreaming}
                        />
                        <FileUploadSection.Component workspaceSlug={slug} />
                        <ActionButtons
                            primaryLabel={tx('실행하기 →', 'Run →')}
                            onPrimary={handleSubmit}
                            onCancel={stopSummary}
                            cancelLabel={isStreaming ? tx('중지', 'Stop') : tx('초기화', 'Reset')}
                            primaryDisabled={isStreaming}
                        />
                    </div>
                </form>
            </div>
            <div className={cx('right')}>
                <div className={cx('panel_body')}>
                    <ResultPanel
                        title={tx('요약 결과', 'Summary result')}
                        data={displayText}
                        slug={slug}
                        category="summary"
                        chatId={chatId}
                        promptId={promptId}
                        modelName={selectedModel?.name}
                        isStreaming={isStreaming}
                    />
                </div>
            </div>
        </section>
    );
};

export default SummaryPage;
