import classNames from 'classnames/bind';
import { useEffect, useMemo, useState } from 'react';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Dropzone from '~/shared/ui/Dropzone/Dropzone';
import ModelPickersAndTest from '../ModelPickersAndTest/ModelPickersAndTest';
import styles from './SystemPromptAndReference.module.scss';

const cx = classNames.bind(styles);

type UploadedFile = { id: string; name: string; size: number };

type Props = {
    onChangePrompt?: (text: string) => void;
    onUploadFiles?: (files: File[]) => void;
    serviceModel?: string;
    systemPrompt?: string;
};

const SystemPromptAndReference = ({ onChangePrompt, onUploadFiles, serviceModel, systemPrompt: systemPromptProp }: Props) => {
    const [localSystemPrompt, setLocalSystemPrompt] = useState(systemPromptProp ?? '');
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const { data: modelList } = useModelListQuery('all', 'business_trip');
    const modelNames = (modelList ?? []).map(m => m.name);
    const pickerModels = ['Qwen2.5-7B-Instruct-1M', 'gpt-oss-20b'];
    // const selectedModels = { m1: serviceModel ?? pickerModels[0] };

    const handleFiles = (incoming: File[]) => {
        const mapped = incoming.map(f => ({ id: `${f.name}-${f.size}-${f.lastModified}`, name: f.name, size: f.size }));
        setFiles(prev => [...prev, ...mapped]);
        if (onUploadFiles) onUploadFiles(incoming);
    };

    const totalCount = files.length;
    const humanReadableSize = useMemo(() => {
        const total = files.reduce((acc, f) => acc + f.size, 0);
        if (total < 1024) return `${total} B`;
        if (total < 1024 * 1024) return `${Math.round(total / 1024)} KB`;
        return `${(total / (1024 * 1024)).toFixed(1)} MB`;
    }, [files]);

    useEffect(() => {
        if (systemPromptProp !== undefined) setLocalSystemPrompt(systemPromptProp);
    }, [systemPromptProp]);

    const [selectedModels, setSelectedModels] = useState<{ m1?: string; m2?: string; m3?: string }>({
        m1: serviceModel ?? pickerModels[0],
    });

    useEffect(() => {
        if (serviceModel) {
            setSelectedModels(prev => ({ ...prev, m1: serviceModel }));
        }
    }, [serviceModel]);

    return (
        <section className={cx('section')} aria-labelledby="sys-prompt-title">
            <h2 id="sys-prompt-title" className={cx('section_title')}>
                <span>출장 계획서 </span>모델평가
            </h2>

            <div className={cx('card')} aria-labelledby="sys-select-title">
                <div className={cx('sysprompt_wrap')}>
                    <div className={cx('upload_title')} id="sysprompt-title">
                        시스템 프롬프트
                    </div>
                    <div className={cx('sysprompt')}>
                        {/* 옵션에 있는 텍스트를 그대로 표시 */}
                        {systemPromptProp || localSystemPrompt || '기본 프롬프트'}
                    </div>
                </div>

                <div className={cx('prompt_input_wrap')}>
                    <label className={cx('label')} htmlFor="prompt-input">
                        프롬프트 입력
                    </label>
                    <textarea
                        id="prompt-input"
                        className={cx('prompt_textarea')}
                        placeholder="[출장계획서 내용...] 이하, 이것을 틀에 맞게 작성해줘."
                        value={localSystemPrompt}
                        onChange={e => {
                            setLocalSystemPrompt(e.target.value);
                            if (onChangePrompt) onChangePrompt(e.target.value);
                        }}
                        rows={4}
                    />
                </div>

                <div className={cx('upload_wrap')} aria-labelledby="upload-title">
                    <div className={cx('upload_header')}>
                        <div className={cx('upload_title')} id="upload-title">
                            참조 파일 업로드
                        </div>
                        <div className={cx('upload_meta')}>
                            <span>총 {totalCount}개</span>
                            <span className={cx('divider')} />
                            <span>{humanReadableSize}</span>
                        </div>
                    </div>

                    <div className={cx('drop_flex')}>
                        <div className={cx('dropzone_container')}>
                            <Dropzone onFiles={handleFiles} multiple={true} activeClassName={cx('drag_active')} />
                        </div>

                        {files.length > 0 && (
                            <ul className={cx('file_list')} aria-label="업로드된 파일 목록">
                                {files.map(f => (
                                    <li key={f.id} className={cx('file_item')}>
                                        <span className={cx('file_dot')} />
                                        <span className={cx('file_name')}>{f.name}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
                <div className={cx('model_pickers_wrap')}>
                    <ModelPickersAndTest modelOptions={pickerModels} selectedModels={selectedModels} />
                </div>
            </div>
        </section>
    );
};

export default SystemPromptAndReference;
