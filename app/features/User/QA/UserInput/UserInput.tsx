import { Textarea } from '@headlessui/react';
import classNames from 'classnames/bind';
import { useRef, useState } from 'react';
import type { StreamChatRequestType } from '~/api/api';
import useFileUploadManager from '~/shared/hooks/useDocumentsHooks/useFileUploadManager';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Loading from '~/shared/ui/Loading/Loading';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import useModelSelector from '../hooks/useModelSelector';
import FileUpload from './UploadTempFiles/FileUpload';
import ModeToggle from './ModeToggle/ModeToggle';
import styles from './UserInput.module.scss';
import { useParams } from 'react-router'; 
import { useWorkspacesQAQuery } from '~/features/User/Sidebar/hooks/useWorkspacesQuery';

const cx = classNames.bind(styles);

const MAX_TEXTAREA_HEIGHT = 112;

type UserInputProps = {
    isStreaming: boolean;
    onSendMessage: (message: string, payload: StreamChatRequestType) => void;
    onStopStreaming: () => void;
    showIntroShadow?: boolean;
};

const UserInput = ({ isStreaming, onSendMessage, onStopStreaming, showIntroShadow = false }: UserInputProps) => {
    const { slug } = useParams();
    const { data: workspaces } = useWorkspacesQAQuery(); 

    const currentWorkspace = workspaces?.find(w => w.slug === slug);
    const provider = currentWorkspace?.provider as 'openai' | 'anthropic' | 'gemini' | 'huggingface' | undefined;

    const [message, setMessage] = useState(''); //1. 텍스트 입력만 로컬 상태로 관리
    const [isRag, setIsRag] = useState(true);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const { data: modelsData, isLoading: isLoadingModels, isError: isErrorModels } = useModelListQuery('qna', undefined, provider);
    const loadedModels = modelsData?.filter(model => model.loaded) || []; // 로드된 모델만 필터링
    const { selectedModel, setSelectedModel, modelError, validateModel } = useModelSelector(loadedModels); //2. 모델 선택 로직 분리
    const fileManager = useFileUploadManager(); // 3. 파일 업로드 로직 분리

    // 텍스트 자동 크기 조절
    const handleAutoResize = (el: HTMLTextAreaElement) => {
        el.style.height = 'auto';
        const newHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
        el.style.height = `${newHeight}px`;
        el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? 'auto' : 'hidden';
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
        handleAutoResize(e.currentTarget);
    };

    // 4. 전송 로직
    const handleSend = async (msg: string) => {
        if (!msg.trim()) return;
        if (!validateModel()) return;
        const payload: StreamChatRequestType = {
            message: msg,
            provider: selectedModel!.provider,
            model: selectedModel!.name,
            attachments: fileManager.getAttachments(),
            rag_flag: isRag,
        };
        onSendMessage(msg, payload);
        setMessage(''); // input 초기화
        fileManager.resetFiles();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (message.trim() && !isStreaming) handleSend(message);
        }
    };

    return (
        <>
        <div className={cx('user_input_container', { intro_shadow: showIntroShadow, intro_mode: showIntroShadow })}>
        {showIntroShadow && <div className={cx('glow')} aria-hidden="true" />}
            <div className={cx('user_input')} aria-busy={isStreaming || fileManager.upload.isPending}>
                <div className={cx('header')}>
                    <SelectModel
                        options={loadedModels}
                        value={selectedModel || loadedModels[0]}
                        onChange={setSelectedModel}
                        getLabel={m => m.name}
                        getKey={m => m.id}
                        disabled={isStreaming || isLoadingModels}
                        loading={isLoadingModels}
                        loadingElement={<Loading size="sm" variant="default" />}
                        buttonClassName={cx('model_button_custom')}
                        ariaLabel="모델 선택"
                    />
                    {modelError && <span className={cx('error')}>{modelError}</span>}
                    <ModeToggle isRag={isRag} onChange={setIsRag} disabled={isStreaming} />
                </div>
                <div className={cx('input_box')}>
                    <div className={cx('input_wrap')}>
                        <Textarea
                            ref={textareaRef}
                            name="message"
                            value={message}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            placeholder="Send a message"
                            rows={1}
                            className={cx('textarea')}
                            disabled={isStreaming}
                        />
                        <FileUpload
                            key={fileManager.fileUploadKey}
                            stream={{ isPending: isStreaming }}
                            fileInputRef={fileManager.fileInputRef}
                            upload={fileManager.upload}
                            uploadedFiles={fileManager.uploadedFiles}
                            onRemoveFile={fileManager.removeFile}
                            validateFiles={fileManager.validateFiles}
                        />
                    </div>
                    {!isStreaming ? (
                        <button
                            type="button"
                            aria-label="전송"
                            className={cx('icon_button', 'send')}
                            onClick={() => handleSend(message)}
                            disabled={!message.trim()}>
                            <span className={cx('icon', 'send_icon')} />
                        </button>
                    ) : (
                        <button type="button" aria-label="중지" className={cx('icon_button', 'send')} onClick={onStopStreaming}>
                            <span className={cx('icon', 'send_stop')} />
                        </button>
                    )}
                </div>
            </div>

            </div>
            <div className={cx('divider')} />
        </>
    );
};

export default UserInput;
