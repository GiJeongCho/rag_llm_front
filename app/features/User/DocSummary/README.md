# DocSummary 도메인

문서 요약(Summary)과 문서 생성(DocGen) 기능을 제공하는 도메인입니다.

## 📁 디렉토리 구조

```
DocSummary/
├─ DocSummary.module.scss     # 공통 스타일
├─ hooks/
│  ├─ useSummaryForm.ts       # ⭐ Summary 폼 상태 관리 (핵심)
│  ├─ useDocGenForm.ts        # ⭐ DocGen 폼 상태 관리 (핵심)
│  ├─ useSummaryStreamManager.ts
│  ├─ useSummaryStreamMutation.ts
│  ├─ useDocGenStreamManager.ts
│  ├─ useDocGenStreamMutation.ts
│  ├─ useSummaryTemplatesQuery.ts
│  ├─ useDocGenTemplatesQuery.ts
│  └─ useTemplateManager.ts
├─ LeftFormPanel/             # 왼쪽 폼 패널 컴포넌트들
└─ RightResultPanel/          # 오른쪽 결과 패널 컴포넌트들

routes/UserPage/
├─ SummaryPage.tsx            # ⭐ 텍스트 요약 (Hook + 마크업)
└─ DocGenPage.tsx             # ⭐ 문서 생성 (Hook + 마크업)
```

## 🎯 아키텍처 패턴

### 1. 극단적으로 간소화된 구조

```
Page (routes/)
  ├─ 라우팅 가드 (slug 검증)
  ├─ 모델 데이터 로딩
  ├─ Hook 호출 (비즈니스 로직)
  └─ 마크업 직접 작성
       ↓
Custom Hook (features/hooks/)
  ├─ 템플릿 데이터 패칭
  ├─ 폼 상태 관리
  ├─ 스트리밍 관리
  └─ 이벤트 핸들러
       ↓
작은 컴포넌트들 (features/)
  └─ ResultPanel, FileUploadSection 등
```

**핵심 원칙:**

-   ✅ **중간 컴포넌트 제거**: Summary, DocGen 등 Pass-through 컴포넌트 삭제
-   ✅ **Hook 중심**: 모든 비즈니스 로직은 Custom Hook에 응집
-   ✅ **Page = Hook + UI**: 한 파일에서 전체 흐름 파악 가능
-   ✅ **작은 컴포넌트만 분리**: 재사용 가치가 있는 것만 컴포넌트화

### 2. 의존성 흐름

**Before (3단계 구조):**

```
SummaryPage (30줄)
  ↓ props 전달
SummaryContainer (64줄)
  ↓ Hook 호출
Summary (145줄)
  ↓ 마크업
ResultPanel
```

-   ❌ 3개 파일 (239줄)
-   ❌ 2단계 Props Drilling
-   ❌ 코드 추적 어려움

**After (2단계 구조):**

```
SummaryPage (127줄)
  ├─ useModelListQuery()       // 모델 데이터
  ├─ useSummaryForm()           // 비즈니스 로직
  │    ├─ useSummaryTemplatesQuery()
  │    ├─ useSummaryStreamManager()
  │    └─ useServerDocuments()
  └─ 마크업 (직접 작성)
       ↓
     ResultPanel, FileUploadSection (작은 컴포넌트)
```

-   ✅ 1개 파일 (127줄)
-   ✅ Props Drilling 제거
-   ✅ 한 파일에서 전체 흐름 파악

**개선 효과:**

-   **파일 수 감소**: 3개 → 1개 (66% 감소)
-   **코드 추적 용이**: 한 파일에서 Hook 호출부터 UI까지 모두 확인
-   **로직 위치 명확**: Hook = 비즈니스 로직, Page = 조율 + UI

## 🔧 주요 컴포넌트

### SummaryPage / DocGenPage (routes/)

-   **역할**: 모든 것 (가드 + 로직 + UI)
-   **책임**:
    -   URL 파라미터 가드 (`slug` 검증)
    -   모델 데이터 패칭
    -   **Custom Hook 호출** (비즈니스 로직)
    -   로딩/에러 처리
    -   **마크업 직접 작성** (중간 컴포넌트 제거)
-   **규칙**: 비즈니스 로직은 Hook에 위임, UI는 직접 작성

```tsx
// ✅ 올바른 예시
const SummaryPage = () => {
    const { slug } = useParams();
    if (!slug) return null;

    // 1. 모델 데이터 패칭
    const { data, isLoading, isError } = useModelListQuery('summary');
    const loadedModels = data?.filter(m => m.loaded) || [];

    // 2. 비즈니스 로직 Hook 호출
    const { selectedModel, systemPrompt, setSelectedModel, setSystemPrompt, handleSubmit, handleReset } = useSummaryForm({
        slug,
        loadedModels,
    });

    // 3. 로딩/에러 처리
    if (isLoading) return <Loading />;
    if (isError) return <div>에러</div>;

    // 4. 마크업 직접 작성
    return (
        <section className={cx('wrap')}>
            <div className={cx('left')}>
                <SelectModel value={selectedModel} onChange={setSelectedModel} />
                <CustomTextArea value={systemPrompt} onChange={setSystemPrompt} />
                <ActionButtons onPrimary={handleSubmit} onCancel={handleReset} />
            </div>
            <div className={cx('right')}>
                <ResultPanel data={displayText} chatId={chatId} />
            </div>
        </section>
    );
};
```

### useSummaryForm / useDocGenForm (hooks/)

-   **역할**: 폼 상태 및 비즈니스 로직 응집
-   **책임**:
    -   템플릿 데이터 패칭
    -   폼 상태 관리 (모델, 프롬프트 등)
    -   스트리밍 관리
    -   서버 문서 관리
    -   제출/초기화 핸들러
-   **장점**: 테스트 가능, 재사용 가능

```tsx
// ✅ 올바른 예시
const useSummaryForm = ({ slug, loadedModels }: Params) => {
    const { data: templatesData } = useSummaryTemplatesQuery();
    const { displayText, chatId, isStreaming, startSummary, stopSummary } = useSummaryStreamManager({ slug });
    const { documents, removeServerDocument } = useServerDocuments(slug, true);

    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);
    // ... 기타 상태

    const handleSubmit = () => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }
        startSummary({
            /* ... */
        });
    };

    const handleReset = () => {
        // 초기화 로직
    };

    return {
        // 상태 및 핸들러 반환
    };
};
```

### 작은 컴포넌트들 (ResultPanel, FileUploadSection 등)

-   **역할**: 재사용 가능한 작은 UI 조각
-   **책임**:
    -   Props로 받은 데이터 렌더링
    -   특정 기능에 집중 (결과 표시, 파일 업로드 등)
-   **규칙**:
    -   재사용 가치가 있을 때만 컴포넌트로 분리
    -   한 번만 쓰는 UI는 Page에 직접 작성

## 📊 리팩토링 전후 비교

| 항목                | 최초                                   | Container 제거 후          | **중간 컴포넌트 제거 후** | 총 개선       |
| ------------------- | -------------------------------------- | -------------------------- | ------------------------- | ------------- |
| **파일 수**         | 3개<br/>(Page + Container + Summary)   | 2개<br/>(Page + Summary)   | **1개**<br/>(Page만)      | **66% 감소**  |
| **총 코드 줄 수**   | 239줄<br/>(30+64+145)                  | 222줄<br/>(77+145)         | **127줄**<br/>(Page만)    | **47% 감소**  |
| **Props Drilling**  | 2단계<br/>(Page → Container → Summary) | 1단계<br/>(Page → Summary) | **0단계**<br/>(직접 사용) | **완전 제거** |
| **코드 추적**       | 3개 파일 탐색                          | 2개 파일 탐색              | **1개 파일만**            | **즉시 파악** |
| **컴포넌트 재사용** | Summary 재사용 시도                    | Summary 재사용 시도        | **필요 없음**             | **단순함**    |

## 🎨 사용 예시

### 새로운 폼 추가하는 방법

**Step 1: Custom Hook 생성** (비즈니스 로직)

```tsx
// features/MyFeature/hooks/useMyForm.ts
const useMyForm = ({ slug, loadedModels }: Params) => {
    // 1. 데이터 패칭
    const { data: templatesData } = useMyTemplatesQuery();

    // 2. 상태 관리
    const [selectedModel, setSelectedModel] = useState<ModelListItem | null>(null);
    const [prompt, setPrompt] = useState('');

    // 3. 비즈니스 로직
    const handleSubmit = () => {
        if (!selectedModel) {
            alert('모델을 선택해주세요');
            return;
        }
        // 제출 로직
    };

    // 4. 반환
    return {
        selectedModel,
        prompt,
        setSelectedModel,
        setPrompt,
        handleSubmit,
    };
};
```

**Step 2: Page에서 Hook 호출 + 마크업 작성**

```tsx
// routes/MyPage.tsx
const MyPage = () => {
    const { slug } = useParams();
    if (!slug) return null;

    // 모델 로딩
    const { data: models, isLoading } = useModelListQuery('my_category');
    const loadedModels = models?.filter(m => m.loaded) || [];

    // Hook 호출
    const { selectedModel, prompt, setSelectedModel, setPrompt, handleSubmit } = useMyForm({ slug, loadedModels });

    if (isLoading) return <Loading />;

    // 마크업 직접 작성
    return (
        <section className={cx('wrap')}>
            <SelectModel value={selectedModel} onChange={setSelectedModel} />
            <TextArea value={prompt} onChange={setPrompt} />
            <Button onClick={handleSubmit}>실행</Button>
        </section>
    );
};
```

**핵심**: 중간 컴포넌트 없이 Page에서 직접 마크업 작성!

## ✅ 최종 개선 사항

### 1. 극단적 단순화

-   ✅ **파일 수 66% 감소**: 3개 → 1개 (Page만)
-   ✅ **코드 47% 감소**: 239줄 → 127줄
-   ✅ **중간 컴포넌트 완전 제거**: Container, Summary, DocGen 삭제
-   ✅ **Props Drilling 완전 제거**: Hook에서 받아 바로 사용

### 2. 코드 가독성 극대화

-   ✅ **한 파일에서 모든 것 파악**: Hook 호출부터 UI까지
-   ✅ **디버깅 즉시 가능**: 한 파일에서 전체 흐름 확인
-   ✅ **코드 추적 불필요**: 파일 간 이동 없음

### 3. Hook 중심 설계 완성

-   ✅ **useSummaryForm**: 모든 Summary 로직 응집
-   ✅ **useDocGenForm**: 모든 DocGen 로직 응집
-   ✅ **테스트 용이**: Hook 단위로 독립 테스트 가능
-   ✅ **재사용 가능**: 다른 컨텍스트에서도 동일한 Hook 재사용

### 4. 실용주의 원칙

-   ✅ **"한 번만 쓸 UI는 컴포넌트로 만들지 말 것"**
-   ✅ **재사용 가치가 있는 것만 분리** (ResultPanel, FileUploadSection 등)
-   ✅ **추상화보다 명확함 우선**
-   ✅ **YAGNI 원칙** (You Aren't Gonna Need It)

### 5. 유지보수성 대폭 향상

-   ✅ **신규 개발자 온보딩 빠름**: 한 파일만 보면 됨
-   ✅ **버그 수정 시간 단축**: 코드 위치 즉시 파악
-   ✅ **기능 추가 쉬움**: Hook만 수정하거나 Page에 직접 추가

## 🚀 향후 개선 계획

1. **DocGen 스트리밍 구현**

    - `useDocGenStreamManager` 완성
    - `useDocGenForm`에 스트리밍 로직 추가

2. **에러 처리 개선**

    - 전역 에러 바운더리
    - Toast 알림 시스템

3. **성능 최적화**

    - React.memo 적용
    - useMemo/useCallback 최적화

4. **테스트 코드 작성**
    - Hook 단위 테스트
    - 통합 테스트
