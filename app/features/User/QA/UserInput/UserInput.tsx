import { Textarea } from '@headlessui/react';
import classNames from 'classnames/bind';
import { useRef, useState } from 'react';
import type { StreamChatRequestType } from '~/api/api';
import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
import Loading from '~/shared/ui/Loading/Loading';
import SelectModel from '~/shared/ui/SelectModel/SelectModel';
import useFileUploadManager from '../../../../shared/hooks/hooksDocuments/useFileUploadManager';
import useModelSelector from '../hooks/useModelSelector';
import FileUpload from './UploadTempFiles/FileUpload';
import styles from './UserInput.module.scss';

const cx = classNames.bind(styles);

const MAX_TEXTAREA_HEIGHT = 112;

type UserInputProps = {
    slug: string;
    threadSlug: string;
    models: ModelListItem[];
    isLoadingModels?: boolean;
    isStreaming: boolean;
    onSendMessage: (message: string, payload: StreamChatRequestType) => void;
    onStopStreaming: () => void;
};

const UserInput = ({
    slug,
    threadSlug,
    models = [],
    isLoadingModels = false,
    isStreaming,
    onSendMessage,
    onStopStreaming,
}: UserInputProps) => {
    // 🎯 1. 텍스트 입력만 로컬 상태로 관리
    const [message, setMessage] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    // 🎯 2. 모델 선택 로직 분리
    const { selectedModel, setSelectedModel, modelError, validateModel } = useModelSelector(models);

    // 🎯 3. 파일 업로드 로직 분리
    const fileManager = useFileUploadManager();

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

    // 🎯 4. 전송 로직 - 매우 간결!
    const handleSend = async (msg: string) => {
        if (!msg.trim()) return;
        if (!validateModel()) return;

        const payload: StreamChatRequestType = {
            message: msg,
            provider: selectedModel!.provider,
            model: selectedModel!.name,
            attachments: fileManager.getAttachments(),
        };

        onSendMessage(msg, payload);

        // UI 초기화
        setMessage('');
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
            <div className={cx('user_input')} aria-busy={isStreaming || fileManager.upload.isPending}>
                <div className={cx('header')}>
                    <SelectModel<ModelListItem>
                        options={models}
                        value={selectedModel ?? models[0] ?? null}
                        onChange={model => model && setSelectedModel(model)}
                        getLabel={m => m.name}
                        getKey={m => m.id}
                        disabled={isStreaming || isLoadingModels || models.length === 0}
                        loading={isLoadingModels}
                        loadingElement={<Loading size="sm" variant="default" />}
                        buttonClassName={cx('model_button_custom')}
                        ariaLabel="모델 선택"
                    />
                    {modelError && <span className={cx('error')}>{modelError}</span>}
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
                            onNamesChange={fileManager.setUploadedNames}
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
            <div className={cx('divider')} />
        </>
    );
};

export default UserInput;
// import { Textarea } from '@headlessui/react';
// import classNames from 'classnames/bind';
// import { useEffect, useRef, useState } from 'react';
// import type { StreamChatRequestType } from '~/api/api';
// import type { ModelListItem } from '~/shared/hooks/useModelListQuery';
// import Loading from '~/shared/ui/Loading/Loading';
// import SelectModel from '~/shared/ui/SelectModel/SelectModel';
// import useFileUploadMutation from '../hooks/useFileUploadMutation';
// import useStreamChatStream from '../hooks/useStreamChatStream';
// import FileUpload from './UploadTempFiles/FileUpload';
// import styles from './UserInput.module.scss';

// const cx = classNames.bind(styles);

// // TODO : getModel API 연동
// const MAX_TEXTAREA_HEIGHT = 112; // 최대 높이 설정

// type UserInputProps = {
//     slug: string;
//     threadSlug: string;
//     models: ModelListItem[];
//     isLoadingModels?: boolean; // 모델 로딩 상태 추가
//     onStart?: () => void;
//     onSend?: (msg: string) => void;
//     onChunk?: (t: string) => void;
//     onDone?: () => void;
//     onError?: (e: unknown) => void;
// };

// const UserInput = ({ slug, threadSlug, models = [], isLoadingModels = false, onStart, onSend, onChunk, onDone, onError }: UserInputProps) => {
//     const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(models[0] || null);
//     const [message, setMessage] = useState<string>('');
//     const textareaRef = useRef<HTMLTextAreaElement | null>(null);
//     const [partial, setPartial] = useState<string>('');
//     const ctrlRef = useRef<AbortController | null>(null);
//     const fileInputRef = useRef<HTMLInputElement | null>(null);
//     const upload = useFileUploadMutation({ defaultWorkspaces: null });
//     const [uploadedNames, setUploadedNames] = useState<string[]>([]);
//     const [fileUploadKey, setFileUploadKey] = useState<number>(0);
//     const [modelError, setModelError] = useState<string>('');
//     const removeUploadedNames = () => setUploadedNames([]);

//     // 스트리밍 채팅 훅 사용
//     const stream = useStreamChatStream({
//         slug,
//         threadSlug,
//         category: 'qa',
//         onController: c => {
//             ctrlRef.current = c;
//         },
//         onChunk: t => {
//             setPartial(p => p + t);
//             onChunk && onChunk(t);
//         },
//         onDone: () => {
//             setPartial('');
//             onDone && onDone();
//         },
//         onError: e => {
//             setPartial('');
//             onError && onError(e);
//         },
//     });

//     // 파일 업로드 훅

//     // 전송 버튼 클릭 시 스트리밍 시작
//     const handleSend = async (msg: string) => {
//         if (!msg) return;

//         // 모델 검증
//         if (!selectedModel?.provider || !selectedModel?.name) {
//             setModelError('모델이 선택되지 않았습니다. 모델을 선택해주세요.');
//             return;
//         }

//         setModelError('');

//         onStart?.();
//         onSend?.(msg);
//         console.log('--- msg', msg);

//         try {
//             const payload: StreamChatRequestType = {
//                 message: msg,
//                 provider: selectedModel?.provider,
//                 model: selectedModel?.name,
//             };
//             if (uploadedNames.length > 0) {
//                 payload.attachments = uploadedNames.map(n => ({
//                     name: n,
//                     mime: 'application/pdf,',
//                     contentString: n,
//                 }));
//             }
//             console.log('--- payload', payload);
//             await stream.mutateAsync(payload);
//         } catch (e) {
//             // 에러 처리
//         } finally {
//             removeUploadedNames();
//             setFileUploadKey(k => k + 1);
//             setMessage('');
//         }
//     };

//     // 중지 버튼 클릭 시 스트리밍 중지
//     const handleStop = () => {
//         ctrlRef.current?.abort();
//     };

//     // 텍스트 자동 크기 조절
//     const handleAutoResize = (el: HTMLTextAreaElement) => {
//         el.style.height = 'auto';
//         const newHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
//         el.style.height = `${newHeight}px`;
//         el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? 'auto' : 'hidden';
//     };

//     // 텍스트 입력 시 자동 크기 조절
//     const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
//         setMessage(e.target.value);
//         handleAutoResize(e.currentTarget);
//     };

//     // 엔터키 입력 시 전송
//     const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
//         if (e.key === 'Enter' && !e.shiftKey) {
//             e.preventDefault();
//             if (message.trim() && !stream.isPending) handleSend(message);
//         }
//     };

//     // 모델 목록이 변경될 때마다 첫 번째 모델을 기본값으로 설정
//     useEffect(() => {
//         if (models.length > 0) {
//             setSelectedModel(models[0]);
//         } else {
//             setSelectedModel(null);
//         }
//     }, [models]);

//     useEffect(() => {
//         if (models.length === 0) {
//             setSelectedModel(null);
//             return;
//         }

//         // 현재 선택된 모델이 새로운 models 배열에도 있는지 확인
//         if (selectedModel) {
//             const stillExists = models.find(m => m.id === selectedModel.id && m.provider === selectedModel.provider && m.name === selectedModel.name);

//             if (stillExists) {
//                 // 선택된 모델이 여전히 존재하면 유지 (참조만 업데이트)
//                 setSelectedModel(stillExists);
//                 return;
//             }
//         }

//         // 선택된 모델이 없거나 더 이상 존재하지 않으면 첫 번째 모델로 설정
//         setSelectedModel(models[0]);
//     }, [models]);

//     // 모델이 선택될 때 에러 초기화
//     useEffect(() => {
//         if (selectedModel?.provider && selectedModel?.name) {
//             setModelError('');
//         }
//     }, [selectedModel]);

//     return (
//         <>
//             <div className={cx('user_input')} aria-busy={stream.isPending || upload.isPending}>
//                 <div className={cx('header')}>
//                     <SelectModel<ModelListItem>
//                         options={models}
//                         value={selectedModel ?? models[0] ?? null}
//                         onChange={model => model && setSelectedModel(model)}
//                         getLabel={m => m.name}
//                         getKey={m => m.id}
//                         disabled={stream.isPending || isLoadingModels || models.length === 0}
//                         loading={isLoadingModels}
//                         loadingElement={<Loading size="sm" variant="default" />}
//                         buttonClassName={cx('model_button_custom')} // UserInput 스타일 적용
//                         ariaLabel="모델 선택"
//                     />
//                 </div>
//                 <div className={cx('input_box')}>
//                     <div className={cx('input_wrap')}>
//                         <Textarea
//                             ref={textareaRef}
//                             name="message"
//                             value={message}
//                             onChange={handleChange}
//                             onKeyDown={handleKeyDown}
//                             placeholder="Send a message"
//                             rows={1}
//                             className={cx('textarea')}
//                         />
//                         <FileUpload
//                             key={fileUploadKey}
//                             stream={stream}
//                             fileInputRef={fileInputRef}
//                             upload={upload}
//                             onNamesChange={setUploadedNames}
//                         />
//                     </div>
//                     {!stream.isPending ? (
//                         <button
//                             type="button"
//                             aria-label="전송"
//                             className={cx('icon_button', 'send')}
//                             onClick={() => handleSend(message)}
//                             disabled={!message.trim()}>
//                             <span className={cx('icon', 'send_icon')} />
//                         </button>
//                     ) : (
//                         <button type="button" aria-label="중지" className={cx('icon_button', 'send')} onClick={handleStop}>
//                             <span className={cx('icon', 'send_stop')} />
//                         </button>
//                     )}
//                 </div>
//             </div>
//             <div className={cx('divider')}></div>
//         </>
//     );
// };

// export default UserInput;
