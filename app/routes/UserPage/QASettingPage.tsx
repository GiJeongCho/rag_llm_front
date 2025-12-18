import classNames from 'classnames/bind';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import useUpdateWorkspaceMutation from '~/features/User/QASetting/hooks/useUpdateWorkspaceMutation';
import useWorkspaceDetailQuery from '~/features/User/QASetting/hooks/useWorkspaceDetailQuery';
import UserLLMSetting from '~/features/User/QASetting/UserLLMSetting';
import UserVectorSearchSetting from '~/features/User/QASetting/UserVectorSearchSetting';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './QASettingPage.module.scss';
import useI18n from '~/shared/hooks/useI18n';
import api from '~/api'; 

const cx = classNames.bind(styles);

const QASettingPage = () => {
    const { tx } = useI18n();
    const { slug } = useParams();
    const { data: workspaceData, isLoading, isError } = useWorkspaceDetailQuery(slug);

    // 통합 상태 관리 - 항상 정의된 값으로 초기화!
    const [provider, setProvider] = useState<string>('huggingface');
    const [temperature, setTemperature] = useState<number>(0.3);
    const [chatHistory, setChatHistory] = useState<number>(20);
    const [systemPrompt, setSystemPrompt] = useState<string>('');
    const [queryRefusalResponse, setQueryRefusalResponse] = useState<string>('');
    const [vectorSearchMode, setVectorSearchMode] = useState<string>('similarity');
    const [similarityThreshold, setSimilarityThreshold] = useState<number>(0.25);
    const [topN, setTopN] = useState<number>(4);
    const [openaiApiKey, setOpenaiApiKey] = useState<string>('');
    const [anthropicApiKey, setAnthropicApiKey] = useState<string>('');
    const [geminiApiKey, setGeminiApiKey] = useState<string>('');
    const [isValidating, setIsValidating] = useState(false); // 검증 로딩 상태

    // workspaceData 로드 시 상태 동기화
    useEffect(() => {
        if (workspaceData) {
            setProvider(workspaceData.provider || 'huggingface');
            setTemperature(workspaceData.temperature ?? 0.3);
            setChatHistory(workspaceData.chatHistory ?? 20);
            setSystemPrompt(workspaceData.systemPrompt || '');
            setQueryRefusalResponse(workspaceData.queryRefusalResponse || '');
            setVectorSearchMode(workspaceData.vectorSearchMode || 'similarity');
            setSimilarityThreshold(workspaceData.similarityThreshold ?? 0.25);
            setTopN(workspaceData.topN ?? 4);
            setOpenaiApiKey(workspaceData.openaiApiKey || '');
            setAnthropicApiKey(workspaceData.anthropicApiKey || '');
            setGeminiApiKey(workspaceData.geminiApiKey || '');
        }
    }, [workspaceData]);

    // API 키 유효성 상태 (기본값 true: 기존 저장된 키는 유효하다고 가정)
    const [isApiKeyValid, setIsApiKeyValid] = useState<boolean>(true);

    // Mutation 훅
    const updateMutation = useUpdateWorkspaceMutation({ slug: slug || '' });

    // 설정 업데이트 핸들러
    const handleUpdate = async () => {
        if (!slug) return;
        
        if (provider === 'huggingface') {
            updateMutation.mutate({
                provider,
                temperature,
                chatHistory,
                systemPrompt,
                queryRefusalResponse,
                vectorSearchMode,
                similarityThreshold,
                topN,
                openaiApiKey,
                anthropicApiKey,
                geminiApiKey,
            });
            return;
        }

        // 1. 현재 선택된 Provider의 API Key 찾기
        let currentKey = '';
        if (provider === 'openai') currentKey = openaiApiKey;
        else if (provider === 'anthropic') currentKey = anthropicApiKey;
        else if (provider === 'gemini') currentKey = geminiApiKey;
        
        // 2. 빈 값 체크
        if (!currentKey.trim()) {
            alert(tx('API 키를 입력해주세요.', 'Please enter API Key.'));
            return;
        }

        // 3. 유효성 검사가 안 된 상태라면 -> 서버에 강제 검증 요청
        if (!isApiKeyValid) {
            setIsValidating(true); // 로딩 시작
            try {
                const res = await api.v1.checkApiKeyV1WorkspaceCheckApiKeyPost({
                    apiKey: currentKey,
                    provider: provider as any, // 타입 불일치 시 as any 사용
                });

                if (!res.data?.valid) {
                    // 검증 실패: 알림 띄우고 저장 중단
                    alert(res.data?.reason || tx('유효하지 않은 API 키입니다.', 'Invalid API Key'));
                    setIsValidating(false);
                    return; 
                }
                
                // 검증 성공: 상태 업데이트 후 아래 저장 로직으로 진행
                setIsApiKeyValid(true);

            } catch (error) {
                console.error(error);
                alert(tx('API 키 검증 중 오류가 발생했습니다.', 'Error validating API Key'));
                setIsValidating(false);
                return; // 에러 시 중단
            }
            setIsValidating(false); // 로딩 끝
        }

        updateMutation.mutate({
            provider,
            temperature,
            chatHistory,
            systemPrompt,
            queryRefusalResponse,
            vectorSearchMode,
            similarityThreshold,
            topN,
            openaiApiKey,
            anthropicApiKey,
            geminiApiKey,
        });
    };

    // 초기화 핸들러
    const handleReset = () => {
        if (workspaceData) {
            setProvider(workspaceData.provider || 'huggingface');
            setTemperature(workspaceData.temperature ?? 0.3);
            setChatHistory(workspaceData.chatHistory ?? 20);
            setSystemPrompt(workspaceData.systemPrompt || '');
            setQueryRefusalResponse(workspaceData.queryRefusalResponse || '');
            setVectorSearchMode(workspaceData.vectorSearchMode || 'similarity');
            setSimilarityThreshold(workspaceData.similarityThreshold ?? 0.25);
            setTopN(workspaceData.topN ?? 4);
            setOpenaiApiKey(workspaceData.openaiApiKey || '');
            setAnthropicApiKey(workspaceData.anthropicApiKey || '');
            setGeminiApiKey(workspaceData.geminiApiKey || '');
        }
    };

    // 파라미터 가드
    if (!slug) return <div>워크스페이스를 찾을 수 없습니다.</div>;

    // 로딩 상태 처리 - 데이터 로드 전에는 아무것도 렌더링 안 함
    if (isLoading) return <Loading size="lg" variant="gradient_circle" className="fullpage" />;

    // 에러 상태 처리
    if (isError) return <div>워크스페이스 설정을 불러오지 못했습니다.</div>;

    // workspaceData가 없으면 렌더링 안 함 (추가 보호)
    if (!workspaceData) return <Loading size="lg" variant="gradient_circle" className="fullpage" />;

    // Provider 변경 시 유효성 상태 리셋 (기존 키 사용 가능하도록)
    const handleProviderChange = (newProvider: string) => {
        setProvider(newProvider);
        setIsApiKeyValid(true);
    };
    const handleApiKeyValidityChange = (isValid: boolean) => {
        // console.log('Validity Changed:', isValid); // 디버깅용
        setIsApiKeyValid(isValid);
    };
    const handleApiKeyChange = (setter: (val: string) => void) => (value: string) => {
        setter(value);
        setIsApiKeyValid(false); // 키가 한 글자라도 바뀌면 무조건 저장 불가!
    };

    return (
        <div className={cx('container')}>
            <header>{tx('설정', 'Settings')}</header>
            <section className={cx('wrapper')}>
                <div className={cx('content')}>
                    <h3>{tx('Q&A LLM 설정', 'Q&A LLM Settings')}</h3>
                    <main>
                        <UserLLMSetting
                            provider                = {provider}
                            setProvider             = {handleProviderChange}
                            temperature             = {temperature}
                            setTemperature          = {setTemperature}
                            chatHistory             = {chatHistory}
                            setChatHistory          = {setChatHistory}
                            systemPrompt            = {systemPrompt}
                            setSystemPrompt         = {setSystemPrompt}
                            queryRefusalResponse    = {queryRefusalResponse}
                            setQueryRefusalResponse = {setQueryRefusalResponse}
                            openaiApiKey            = {openaiApiKey}
                            setOpenaiApiKey         = {handleApiKeyChange(setOpenaiApiKey)}
                            anthropicApiKey         = {anthropicApiKey}
                            setAnthropicApiKey      = {handleApiKeyChange(setAnthropicApiKey)}
                            geminiApiKey            = {geminiApiKey}
                            setGeminiApiKey         = {handleApiKeyChange(setGeminiApiKey)}
                            onApiKeyValidChange     = {handleApiKeyValidityChange}
                        />
                    </main>
                </div>
                <div className={cx('content')}>
                    <h3>{tx('벡터 데이터베이스', 'Vector Database')}</h3>
                    <main>
                        <UserVectorSearchSetting
                            workspaceSlug           = {slug}
                            vectorSearchMode        = {vectorSearchMode}
                            setVectorSearchMode     = {setVectorSearchMode}
                            similarityThreshold     = {similarityThreshold}
                            setSimilarityThreshold  = {setSimilarityThreshold}
                            topN                    = {topN}
                            setTopN                 = {setTopN}
                            vectorCount             = {workspaceData.vectorCount || 0}
                        />
                    </main>
                </div>
            </section>
            <div className={cx('btn_container')}>
                <button className={cx('custom-btn')} onClick={handleReset} disabled={updateMutation.isPending}>
                    {tx('설정 초기화', 'Reset Settings')}
                </button>
                <button className={cx('custom-btn-primary')} onClick={handleUpdate} disabled={updateMutation.isPending || isValidating}>
                    {updateMutation.isPending || isValidating 
                        ? tx('처리 중...', 'Processing...') 
                        : tx('설정 업데이트', 'Update Settings')}
                </button>
            </div>
        </div>
    );
};

export default QASettingPage;
