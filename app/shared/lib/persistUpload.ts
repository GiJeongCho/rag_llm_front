export type PipelinePhase = 'pending' | 'uploading' | 'extracting' | 'ingesting' | 'completed' | 'error';

export type PersistedVectorPipeline = {
  files: Array<{ name: string; size: number }>;
  phase: PipelinePhase;
  startedAt: number;
  error?: string;
};

const PIPELINE_KEY = 'vector-pipeline';

export function savePipeline(data: PersistedVectorPipeline) {
  try {
    localStorage.setItem(PIPELINE_KEY, JSON.stringify(data));
  } catch {
    // no-op
  }
}

export function loadPipeline(): PersistedVectorPipeline | null {
  try {
    const raw = localStorage.getItem(PIPELINE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedVectorPipeline;
  } catch {
    return null;
  }
}

export function updatePipeline(patch: Partial<PersistedVectorPipeline>) {
  const cur = loadPipeline();
  if (!cur) return;
  savePipeline({ ...cur, ...patch });
}

export function clearPipeline() {
  try {
    localStorage.removeItem(PIPELINE_KEY);
  } catch {
    // no-op
  }
}

export type LevelState = Record<string, 'idle' | 'uploading' | 'success' | 'error'>;

const LEVEL_KEY = 'security-level-upload';

export function saveLevelState(
  service: 'doc_gen' | 'summary' | 'qna',
  state: LevelState,
  fileNames: Record<string, string | null>
) {
  try {
    const raw = localStorage.getItem(LEVEL_KEY);
    const cur = raw ? JSON.parse(raw) : {};
    cur[service] = { state, fileNames };
    localStorage.setItem(LEVEL_KEY, JSON.stringify(cur));
  } catch {
    // no-op
  }
}

export function loadLevelState(
  service: 'doc_gen' | 'summary' | 'qna'
): { state: LevelState; fileNames: Record<string, string | null> } {
  try {
    const raw = localStorage.getItem(LEVEL_KEY);
    const cur = raw ? JSON.parse(raw) : {};
    return (
      cur[service] ?? {
        state: { '1': 'idle', '2': 'idle', '3': 'idle' },
        fileNames: { '1': null, '2': null, '3': null },
      }
    );
  } catch {
    return {
      state: { '1': 'idle', '2': 'idle', '3': 'idle' },
      fileNames: { '1': null, '2': null, '3': null },
    };
  }
}

// ===== LLM Evaluation uploads (SystemPromptAndReference) =====
export type EvalUploadedFile = { id: string; name: string; size: number; status: 'uploading' | 'done' | 'error' };
const EVAL_FILES_KEY = 'llm-eval-upload-files';

export function saveEvalFiles(files: EvalUploadedFile[]) {
  try {
    localStorage.setItem(EVAL_FILES_KEY, JSON.stringify(files));
  } catch {
    // no-op
  }
}

export function loadEvalFiles(): EvalUploadedFile[] {
  try {
    const raw = localStorage.getItem(EVAL_FILES_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr as EvalUploadedFile[];
  } catch {
    return [];
  }
}

export function clearEvalFiles() {
  try {
    localStorage.removeItem(EVAL_FILES_KEY);
  } catch {
    // no-op
  }
}

// ===== Fine-tuning state (dataset selection + job tracking) =====
type FineTunePersist = { jobId?: string; category?: string; trainSetFileName?: string | null };
const FINETUNE_KEY = 'llm-finetune';

export function saveFineTuneState(patch: Partial<FineTunePersist>) {
  try {
    const cur = loadFineTuneState();
    const next: FineTunePersist = { ...cur, ...patch };
    localStorage.setItem(FINETUNE_KEY, JSON.stringify(next));
  } catch {
    // no-op
  }
}

export function loadFineTuneState(): FineTunePersist {
  try {
    const raw = localStorage.getItem(FINETUNE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as FineTunePersist;
  } catch {
    return {};
  }
}

export function clearFineTuneState() {
  try {
    localStorage.removeItem(FINETUNE_KEY);
  } catch {
    // no-op
  }
}

// ===== Security - last selected service =====
const SECURITY_SERVICE_KEY = 'security-last-service';

export function saveLastSecurityService(service: 'doc_gen' | 'summary' | 'qna') {
  try {
    localStorage.setItem(SECURITY_SERVICE_KEY, service);
  } catch {
    // no-op
  }
}

export function loadLastSecurityService(): 'doc_gen' | 'summary' | 'qna' {
  try {
    const s = localStorage.getItem(SECURITY_SERVICE_KEY);
    if (s === 'doc_gen' || s === 'summary' || s === 'qna') return s;
    return 'doc_gen';
  } catch {
    return 'doc_gen';
  }
}



// 추가: 보안 키워드 업로드 대기 상태 저장소
type LevelPending = Record<string, { baseline: string; startedAt: number }>;
const LEVEL_PENDING_KEY = 'security-level-pending';

export function saveLevelPending(
  service: 'doc_gen' | 'summary' | 'qna',
  levelKey: string,
  baseline: string
) {
  try {
    const raw = localStorage.getItem(LEVEL_PENDING_KEY);
    const cur = raw ? JSON.parse(raw) : {};
    const bucket: LevelPending = cur[service] ?? {};
    bucket[levelKey] = { baseline, startedAt: Date.now() };
    cur[service] = bucket;
    localStorage.setItem(LEVEL_PENDING_KEY, JSON.stringify(cur));
  } catch {}
}

export function loadLevelPending(service: 'doc_gen' | 'summary' | 'qna'): LevelPending {
  try {
    const raw = localStorage.getItem(LEVEL_PENDING_KEY);
    const cur = raw ? JSON.parse(raw) : {};
    return (cur[service] ?? {}) as LevelPending;
  } catch {
    return {};
  }
}

export function clearLevelPending(service: 'doc_gen' | 'summary' | 'qna', levelKey: string) {
  try {
    const raw = localStorage.getItem(LEVEL_PENDING_KEY);
    const cur = raw ? JSON.parse(raw) : {};
    const bucket: LevelPending = cur[service] ?? {};
    delete bucket[levelKey];
    cur[service] = bucket;
    localStorage.setItem(LEVEL_PENDING_KEY, JSON.stringify(cur));
  } catch {}
}


