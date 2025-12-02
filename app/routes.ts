import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

//TODO 레이아웃을 다음과 같이 전역으로 감쌀 수 있습니다.
export default [
    // 로그인 페이지는 Layout 바깥에 배치 (인증 체크 우회)
    route('mock-company/login', 'routes/MockLoginPage/MockLoginPage.tsx'),

    layout('shared/ui/Layout/Layout.tsx', [
        //User
        index('routes/HomePage/HomePage.tsx'),
        route('workspace/:slug/thread/:threadSlug/chats', 'routes/UserPage/QAPage.tsx'),
        route('workspace/:slug/doc-gen', 'routes/UserPage/DocGenPage.tsx'),
        route('workspace/:slug/summary', 'routes/UserPage/SummaryPage.tsx'),
        route('workspace/:slug/setting', 'routes/UserPage/QASettingPage.tsx'),
        //Admin
        layout('shared/ui/AdminLayout/AdminLayout.tsx',[
            route('admin/vector-db-settings', 'routes/AdminPage/VectorDBSettingsPage.tsx'),
            route('admin/vector-db-search', 'routes/AdminPage/VectorDBSearchPage.tsx'),
            route('admin/user-management', 'routes/AdminPage/UserManagementPage.tsx'),
            // route("admin/security", "routes/AdminPage/SecurityPage.tsx"),
            route('admin/prompt-LLM-settings', 'routes/AdminPage/PromptAndLLMSettingsPage.tsx'),
            route('admin/LLM-memory-upload', 'routes/AdminPage/LLMmodelMemoryUploadPage.tsx'),
            route('admin/llm-select-evaluation', 'routes/AdminPage/LLMselectAndEvaluationPage.tsx'),
            route('admin/finetuning-settings', 'routes/AdminPage/LLMmodelFinetuningPage.tsx'),
            route('admin/llm-detail-settings', 'routes/AdminPage/LLMdetailSettingsPage.tsx'),
        ])
        //TODO 라우팅구조가 복잡해지면 더 세세하게 나눠야함. 각 라우팅마다 다른 레이아웃도 중첩으로 사용 가능
    ]),

    route('*', 'routes/ErrorPage/ErrorPage.tsx'),
    //TODO 없는 경로에 접근 시 에러페이지는 이런식으로 보여줄수있음. 맨 아래에 작성하고 에러페이지에도 원한다면 레이아웃 적용 가능
] satisfies RouteConfig;
