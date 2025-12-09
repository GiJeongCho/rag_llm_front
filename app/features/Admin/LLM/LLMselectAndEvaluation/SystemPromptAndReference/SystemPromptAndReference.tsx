import classNames from 'classnames/bind';
import { useEffect, useMemo, useState } from 'react';
import { useModelListQuery } from '~/shared/hooks/useModelListQuery';
import Dropzone from '~/shared/ui/Dropzone/Dropzone';
import Modal from '~/shared/ui/Modal/Modal';
import api from "~/api";
import ModelPickersAndTest from '../ModelPickersAndTest/ModelPickersAndTest';
import styles from './SystemPromptAndReference.module.scss';
import { useEnsureEvalMutation } from '../../hooks/useEnsureEvalMutation';
import { saveEvalFiles, loadEvalFiles, type EvalUploadedFile } from '~/shared/lib/persistUpload';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type UploadedFile = { id: string; name: string; size: number; status: "uploading" | "done" | "error" };

type Props = {
    onChangePrompt?: (text: string) => void;
    onUploadFiles?: (files: File[]) => void;
    serviceModel?: string;
    systemPrompt?: string;
    task?: string;
    subTask?: string;
    promptId?: number | null;
    onRunStart?: (runs: Array<{ slot: 'm1' | 'm2' | 'm3'; modelName: string }>) => void;
    onModelResult?: (slot: 'm1' | 'm2' | 'm3', modelName: string, result: unknown) => void;
    availableModels?: string[];
};

const SystemPromptAndReference = ({ onChangePrompt, onUploadFiles, serviceModel, systemPrompt: systemPromptProp, task, subTask, promptId, onRunStart, onModelResult, availableModels }: Props) => {
    const { tx } = useI18n();
    const [userPrompt, setUserPrompt] = useState('');
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [validationOpen, setValidationOpen] = useState(false);
    const [validationMsg, setValidationMsg] = useState<string>("");
    // 태스크/세부 태스크에 맞춘 동적 모델 목록 (LLM 메모리 업로드에서 로드된 모델만)
    // normalizeCategory/mapSubtaskToCode 하단 정의를 사용하기 위해 목록 로딩은 아래에서 수행합니다.
    // const selectedModels = { m1: serviceModel ?? pickerModels[0] };



    const handleFiles = async (incoming: File[]) => {
        const normalize = (s: string) => String(s || "").normalize("NFC").toLowerCase();
        const mapped: UploadedFile[] = incoming.map(f => ({ id: `${f.name}-${f.size}-${f.lastModified}`, name: f.name, size: f.size, status: "uploading" }));
        setFiles(prev => {
            const map = new Map<string, UploadedFile>(prev.map(v => [normalize(v.name), v]));
            mapped.forEach(v => map.set(normalize(v.name), v));
            const next = Array.from(map.values());
            saveEvalFiles(next as unknown as EvalUploadedFile[]);
            return next;
        });
        if (onUploadFiles) onUploadFiles(incoming);

        const res = await api.v1.uploadFilesRouteV1TestLlmFilesUploadPost({ files: incoming });
        const savedNames: string[] = (() => {
            const raw = (res as any)?.data?.saved ?? (res as any)?.saved ?? [];
            if (Array.isArray(raw)) return raw.map(String);
            return incoming.map(f => f.name);
        })();
        const norm = (s: string) => String(s || '').normalize('NFC').toLowerCase();
        const loosen = (s: string) => norm(s).replace(/[ _]+/g, '');
        const savedSetStrict = new Set(savedNames.map(norm));
        const savedSetLoose = new Set(savedNames.map(loosen));
        
        setFiles(prev => {
            const next: UploadedFile[] = prev.map(v => {
                const ns = norm(v.name), nl = loosen(v.name);
                const shouldDone = savedSetStrict.has(ns) || savedSetLoose.has(nl);
                return shouldDone ? ({ ...v, status: 'done' } as UploadedFile) : v;
            });
            saveEvalFiles(next as unknown as EvalUploadedFile[]);
            return next;
        });
        
        // 서버 목록으로 한 번 더 정정
        try {
            const listRes = await api.v1.getFilesRouteV1TestLlmFilesGet();
            const serverList: string[] = Array.isArray((listRes as any)?.data?.files)
                ? (listRes as any).data.files
                : Array.isArray((listRes as any)?.data)
                ? (listRes as any).data
                : [];
            const serverSetStrict = new Set(serverList.map(norm));
            const serverSetLoose = new Set(serverList.map(loosen));
            setFiles(prev => {
                const next = prev.map(v => {
                    const ns = norm(v.name), nl = loosen(v.name);
                    if (serverSetStrict.has(ns) || serverSetLoose.has(nl)) return { ...v, status: 'done' as const };
                    return v;
                });
                saveEvalFiles(next as unknown as EvalUploadedFile[]);
                return next;
            });
        } catch {}
    };

    const handleRemove = async (file: UploadedFile) => {
        setFiles(prev => prev.map(v => v.id === file.id ? { ...v, status: "uploading" } : v));
        try {
            await api.v1.deleteFilesRouteV1TestLlmFilesDelete({
                fileNames: [file.name],
            });
            setFiles(prev => {
                const next: UploadedFile[] = prev.filter(v => v.id !== file.id);
                saveEvalFiles(next as unknown as EvalUploadedFile[]);
                return next;
            });
        } catch (e) {
            setFiles(prev => {
                const next: UploadedFile[] = prev.map(v => (v.id === file.id ? ({ ...v, status: "error" } as UploadedFile) : v));
                saveEvalFiles(next as unknown as EvalUploadedFile[]);
                return next;
            });
        }
    };

    const totalCount = files.length;
    const humanReadableSize = useMemo(() => {
        const total = files.reduce((acc, f) => acc + f.size, 0);
        if (total < 1024) return `${total} B`;
        if (total < 1024 * 1024) return `${Math.round(total / 1024)} KB`;
        return `${(total / (1024 * 1024)).toFixed(1)} MB`;
    }, [files]);

    // 시스템 프롬프트는 상단에만 표시하고, 사용자 입력 텍스트 영역은 독립적으로 유지합니다.
    // 동적 모델 목록은 아래 helper 선언 이후에 계산
    const [selectedModels, setSelectedModels] = useState<{ m1?: string; m2?: string; m3?: string }>({ m1: serviceModel ?? '' });
    const [results, setResults] = useState<Record<string, { status: 'idle' | 'running' | 'success' | 'error'; data?: unknown; error?: unknown }>>({});
    const ensureEval = useEnsureEvalMutation();

    const normalizeCategory = (val?: string) => {
        if (val === "문서생성" || val === "doc_gen") return "doc_gen";
        if (val === "문서요약" || val === "summary") return "summary";
        if (val === "질의응답" || val === "QnA" || val === "qna") return "qna";
        return "doc_gen";
    };

    const mapSubtaskToCode = (label?: string): string | null => {
        if (label === "business_trip" || label === "출장계획서" || label === "Business_Trip_Plan") return "business_trip";
        if (label === "report" || label === "보고서" || label === "Business_Trip_Report") return "report";
        if (label === "meeting" || label === "회의록" || label === "Meeting_Minutes") return "meeting";
        return null;
    }

    const headingSubject = useMemo(() => {
        if (task === "문서생성") {
            if (subTask && subTask.trim().length > 0) return subTask;
            return "문서생성";
        }
        if (task && task.trim().length > 0) return task;
        return "문서생성";
    }, [task, subTask]);

    // 동적 모델 목록 로딩 (태스크/세부 태스크 기준, loaded=true만)
    const pickerModels = useMemo(() => {
        if (Array.isArray(availableModels) && availableModels.length > 0) return availableModels;
        // fallback: serviceModel 단일
        return serviceModel ? [serviceModel] : [];
    }, [availableModels, serviceModel]);

    // 모델 옵션이 바뀌면 선택값 기본 보정
    useEffect(() => {
        setSelectedModels(prev => ({
            m1: (serviceModel && serviceModel.trim().length > 0)
                ? serviceModel
                : (pickerModels[0] ?? ''),
            m2: (prev.m2 && pickerModels.includes(prev.m2)) ? prev.m2 : (pickerModels[1] ?? pickerModels[0] ?? ''),
            m3: (prev.m3 && pickerModels.includes(prev.m3)) ? prev.m3 : (pickerModels[2] ?? pickerModels[0] ?? ''),
        }));
    }, [serviceModel, pickerModels]);

    // 복원
    useEffect(() => {
        const persisted = loadEvalFiles();
        if (persisted && persisted.length > 0) {
            setFiles(persisted as unknown as UploadedFile[]);
        }
        // 서버 목록으로 상태 정정
        (async () => {
            try {
                const res = await api.v1.getFilesRouteV1TestLlmFilesGet();
                const serverList: string[] = Array.isArray((res as any)?.data?.files)
                    ? (res as any).data.files
                    : Array.isArray((res as any)?.data)
                    ? (res as any).data
                    : [];
                const norm = (s: string) => String(s || '').normalize('NFC').toLowerCase();
                const loosen = (s: string) => norm(s).replace(/[ _]+/g, '');
                const serverSetStrict = new Set(serverList.map(norm));
                const serverSetLoose = new Set(serverList.map(loosen));
                setFiles(prev => {
                    const next = prev.map(v => {
                        const nameStrict = norm(v.name);
                        const nameLoose = loosen(v.name);
                        if (serverSetStrict.has(nameStrict) || serverSetLoose.has(nameLoose)) {
                            return { ...v, status: 'done' as const };
                        }
                        return v;
                    });
                    saveEvalFiles(next as unknown as EvalUploadedFile[]);
                    return next;
                });
            } catch {}
        })();
    }, []);
    const handleRunTest = async (models: { m1?: string; m2?: string; m3?: string }) => {
        const missing: string[] = [];
        if (typeof promptId !== 'number') missing.push(tx('시스템 프롬프트', 'System prompt'));
        if (!task || task.trim().length === 0) missing.push(tx('태스크', 'Task'));
        if (normalizeCategory(task) === 'doc_gen' && (!subTask || subTask.trim().length === 0)) missing.push(tx('세부 태스크', 'Sub task'));
        if (missing.length > 0) {
            setValidationMsg(`${missing.join(', ')}${tx('가(이) 선택되지 않았습니다.', ' not selected.')}`);
            setValidationOpen(true);
            return;
        }
    
        const runs: Array<{ slot: 'm1' | 'm2' | 'm3'; modelName: string }> = [];
        if (models.m1 && models.m1.trim().length > 0) runs.push({ slot: 'm1', modelName: models.m1 });
        if (models.m2 && models.m2.trim().length > 0) runs.push({ slot: 'm2', modelName: models.m2 });
        if (models.m3 && models.m3.trim().length > 0) runs.push({ slot: 'm3', modelName: models.m3 });
    
        // 1) 결과 리스트 초기화 → 2) 현재 실행 모델만 'running'으로 세팅
        setResults(() => {
            const init: Record<string, { status: 'idle' | 'running' | 'success' | 'error'; data?: unknown; error?: unknown }> = {};
            runs.forEach(r => { init[r.modelName] = { status: 'running' }; });
            return init;
        });
    
        if (onRunStart) onRunStart(runs);

        let i = 0;
        while (i < runs.length) {
            const { slot, modelName: name } = runs[i];
            try {
                const category = normalizeCategory(task);
                const subcategory = mapSubtaskToCode(subTask) ?? undefined;
    
                const payload = {
                    category,
                    subcategory,
                    promptId: Number(promptId),
                    modelName: name,
                    userPrompt: userPrompt,
                    top_k: 1,
                    search_type: "none",
                };
    
                const data = await ensureEval.mutateAsync(payload);
                setResults(prev => ({ ...prev, [name]: { status: 'success', data } }));
                if (onModelResult) onModelResult(slot, name, data);
            } catch (e) {
                setResults(prev => ({ ...prev, [name]: { status: 'error', error: e } }));
            }
    
            i = i + 1;
        }
    };

    return (
        <>
        <section className={cx("section")} aria-labelledby="sys-prompt-title">
            <h2 id="sys-prompt-title" className={cx("section_title")}><span>{headingSubject} </span>{tx('모델평가', 'Model evaluation')}</h2>

            <div className={cx('card')} aria-labelledby="sys-select-title">
                <div className={cx('sysprompt_wrap')}>
                    <div className={cx('upload_title')} id="sysprompt-title">
                        {tx('시스템 프롬프트', 'System prompt')}
                    </div>
                    <div className={cx('sysprompt')}>
                        {systemPromptProp || tx('기본 프롬프트', 'Default prompt')}
                    </div>
                </div>

                <div className={cx('prompt_input_wrap')}>
                    <label className={cx('label')} htmlFor="prompt-input">
                        {tx('프롬프트 입력', 'User prompt')}
                    </label>
                    <textarea
                        id="prompt-input"
                        className={cx('prompt_textarea')}
                        placeholder={tx('[출장계획서 내용...] 이하, 이것을 틀에 맞게 작성해줘.', 'Enter prompt...')}
                        value={userPrompt}
                        onChange={e => {
                            setUserPrompt(e.target.value);
                            if (onChangePrompt) onChangePrompt(e.target.value);
                        }}
                        rows={4}
                    />
                </div>

                <div className={cx('upload_wrap')} aria-labelledby="upload-title">
                    <div className={cx('upload_header')}>
                        <div className={cx('upload_title')} id="upload-title">
                            {tx('참조 파일 업로드', 'Upload reference files')}
                        </div>
                        <div className={cx('upload_meta')}>
                            <span>{tx('총', 'Total')} {totalCount}{tx('개', '')}</span>
                            <span className={cx('divider')} />
                            <span>{humanReadableSize}</span>
                        </div>
                    </div>

                    <div className={cx('drop_flex')}>
                        <div className={cx('dropzone_container')}>
                            <Dropzone onFiles={handleFiles} multiple={true} activeClassName={cx('drag_active')} />
                        </div>

                        {files.length > 0 && (
                            <ul className={cx('file_list')} aria-label={tx('업로드된 파일 목록', 'Uploaded files')}>
                                {files.map(f => (
                                    <li key={f.id} className={cx('file_item')}>
                                        <div className={cx('file_info')}>
                                            <span className={cx('file_name')} title={f.name}>{f.name}</span>
                                            <span className={cx('file_size')}>{(f.size < 1024) ? `${f.size} B` : (f.size < 1024 * 1024) ? `${Math.round(f.size / 1024)} KB` : `${(f.size / (1024 * 1024)).toFixed(2)}MB`}</span>
                                        </div>
                                        <div className={cx('file_actions')}>
                                            <span
                                                className={cx('status_icon', {
                                                    uploading: f.status === 'uploading',
                                                    done: f.status === 'done',
                                                    error: f.status === 'error',
                                                })}
                                                aria-label={f.status}
                                            />
                                            <button type="button" className={cx('remove_btn')} onClick={() => handleRemove(f)}>×</button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
                <div className={cx('model_pickers_wrap')}>
                    <ModelPickersAndTest
                        modelOptions={pickerModels}
                        selectedModels={selectedModels}
                        onModelChange={setSelectedModels}
                        onRunTest={handleRunTest}
                    />
                </div>
                <div className={cx('results_wrap')} aria-live="polite">
                    <ul>
                        {Object.entries(results).map(([model, r]) => {
                            let label = '';
                            if (r.status === 'running') label = tx('실행 중', 'Running');
                            if (r.status === 'success') label = tx('완료', 'Done');
                            if (r.status === 'error') label = tx('오류', 'Error');
                            return (
                                <li key={model}>
                                    <strong>{model}</strong>: {label}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
        <Modal isOpen={validationOpen} onClose={() => setValidationOpen(false)} title={tx('입력 값 확인', 'Invalid input')} size="sm">
            <div style={{ padding: '12px 0', fontSize: 15 }}>
                {validationMsg || tx('필수 입력 값을 확인하세요.', 'Please check required fields.')}
            </div>
        </Modal>
        </>
    );
};

export default SystemPromptAndReference;
