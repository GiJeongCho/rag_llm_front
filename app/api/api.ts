/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

/** Attachment */
export interface AttachmentType {
    /** Name */
    name: string;
    /** Mime */
    mime: string;
    /** Contentstring */
    contentString: string;
}

/** Body_company_login_mock_company_login_post */
export interface BodyCompanyLoginMockCompanyLoginPostType {
    /** Username */
    username: string;
    /** Password */
    password: string;
}

/** Body_launch_fine_tuning_v1_admin_llm_fine_tuning_post */
export interface BodyLaunchFineTuningV1AdminLlmFineTuningPostType {
    /**
     * Category
     * qa | doc_gen | summary
     */
    category?: string | null;
    /**
     * Basemodelname
     * 베이스 모델 이름(예: gpt-oss)
     */
    baseModelName?: string | null;
    /**
     * Savemodelname
     * 저장될 모델 표시 이름(미지정 시 자동 생성)
     */
    saveModelName?: string | null;
    /**
     * Systemprompt
     * 시스템 프롬프트
     */
    systemPrompt?: string | null;
    /** Batchsize */
    batchSize?: number | null;
    /** Epochs */
    epochs?: number | null;
    /** Learningrate */
    learningRate?: number | null;
    /** Overfittingprevention */
    overfittingPrevention?: boolean | null;
    /** Gradientaccumulationsteps */
    gradientAccumulationSteps?: number | null;
    /**
     * Tuningtype
     * LORA | QLORA | FULL
     */
    tuningType?: string | null;
    /**
     * Quantizationbits
     * QLORA 전용: 4 또는 8
     */
    quantizationBits?: number | null;
    /**
     * Startat
     * 예약 시작 ISO8601 (예: 2025-09-19T13:00:00)
     */
    startAt?: string | null;
    /**
     * Startnow
     * 즉시 실행 여부 (True: 바로 시작, False: 예약만 등록)
     */
    startNow?: boolean | null;
    /**
     * Trainset
     * 학습 CSV 파일
     * @format binary
     */
    trainSet: File;
}

/** Body_override_levels_upload_form_v1_admin_vector_override_levels_upload_post */
export interface BodyOverrideLevelsUploadFormV1AdminVectorOverrideLevelsUploadPostType {
    /** Files */
    files: File[];
    /** Tasks */
    tasks?: string | null;
    /** Level For Tasks */
    level_for_tasks?: string | null;
    /** Qna Level */
    qna_level?: string | null;
    /** Summary Level */
    summary_level?: string | null;
    /** Doc Gen Level */
    doc_gen_level?: string | null;
}

/** Body_upload_endpoint_v1_document_upload_post */
export interface BodyUploadEndpointV1DocumentUploadPostType {
    /** Files */
    files: File[];
    /** Addtoworkspaces */
    addToWorkspaces?: string | null;
}

/** Body_upload_files_route_v1_test_llm_files_upload_post */
export interface BodyUploadFilesRouteV1TestLlmFilesUploadPostType {
    /**
     * Files
     * PDF 등 원본 파일들
     */
    files: File[];
}

/** Body_upload_raw_file_v1_admin_vector_upload_file_post */
export interface BodyUploadRawFileV1AdminVectorUploadFilePostType {
    /** Files */
    files: File[];
}

/** BulkDeleteIn */
export interface BulkDeleteInType {
    /**
     * Ids
     * @minItems 1
     */
    ids: number[];
    /** Retired At */
    retired_at?: string | null;
}

/** BulkUpdateIn */
export interface BulkUpdateInType {
    /**
     * Ids
     * @minItems 1
     */
    ids: number[];
    /** Department */
    department?: string | null;
    /** Position */
    position?: string | null;
    /** Role */
    role?: 'user' | 'admin' | null;
    /** Security Level */
    security_level?: number | null;
}

/**
 * ChatFeedbackRequest
 * 채팅 피드백 요청
 */
export interface ChatFeedbackRequestType {
    /**
     * Chatid
     * 채팅 ID
     */
    chatId: number;
    /**
     * Like
     * 좋아요(true)/싫어요(false)
     */
    like: boolean;
    /**
     * Promptid
     * 프롬프트 템플릿 ID (선택사항)
     */
    promptId?: number | null;
}

/** CompanyUserInfo */
export interface CompanyUserInfoType {
    /** Username */
    username: string;
    /** Password */
    password: string;
}

/** DeleteModelBody */
export interface DeleteModelBodyType {
    /** Modelname */
    modelName: string;
}

/** DeleteRunsBody */
export interface DeleteRunsBodyType {
    /** Runid */
    runId?: number | null;
    /** Category */
    category?: string | null;
    /** Subcategory */
    subcategory?: string | null;
    /** Promptid */
    promptId?: number | null;
    /** Modelname */
    modelName?: string | null;
}

/** DocGenRequest */
export interface DocGenRequestType {
    /** Provider */
    provider?: string | null;
    /** Model */
    model?: string | null;
    /** Templateid */
    templateId: number;
    /** Systemprompt */
    systemPrompt?: string | null;
    /** Userprompt */
    userPrompt?: string | null;
    /** Variables */
    variables?: RoutersUsersWorkspaceChatVariableItemType[];
}

/** EnsureEvalBody */
export interface EnsureEvalBodyType {
    /** Category */
    category: string;
    /** Subcategory */
    subcategory?: string | null;
    /** Promptid */
    promptId: number;
    /** Modelname */
    modelName?: string | null;
    /** Userprompt */
    userPrompt?: string | null;
    /**
     * Top K
     * @default 5
     */
    top_k?: number;
    /**
     * User Level
     * @default 1
     */
    user_level?: number;
    /** Search Type */
    search_type?: string | null;
}

/** ExecuteBody */
export interface ExecuteBodyType {
    /** Question */
    question: string;
    /**
     * Topk
     * @exclusiveMin 0
     * @default 5
     */
    topK?: number;
    /**
     * Securitylevel
     * @min 1
     * @default 1
     */
    securityLevel?: number;
    /** Sourcefilter */
    sourceFilter?: string[] | null;
    /**
     * Tasktype
     * 검색할 작업유형
     */
    taskType: 'doc_gen' | 'summary' | 'qna';
    /**
     * Searchmode
     * 검색 모드 (기본: hybrid)
     */
    searchMode?: 'hybrid' | 'semantic' | 'bm25' | null;
}

/** FineTuneLaunchResponse */
export interface FineTuneLaunchResponseType {
    /**
     * Jobid
     * 생성된 작업 ID (ft-job-xxxx)
     */
    jobId: string;
    /**
     * Started
     * 즉시 실행 여부(True면 즉시 스레드 시작)
     */
    started: boolean;
}

/** FineTuneStatusResponse */
export interface FineTuneStatusResponseType {
    /**
     * Jobid
     * 작업 ID
     */
    jobId: string;
    /**
     * Status
     * queued | scheduled | running | succeeded | failed
     */
    status: string;
    /**
     * Learningprogress
     * 학습 진행률 0~100
     * @min 0
     * @max 100
     * @default 0
     */
    learningProgress?: number;
    /**
     * Saveprogress
     * 저장 단계 진행률 0~100
     * @default 0
     */
    saveProgress?: number | null;
    /**
     * Savestage
     * 저장 단계 라벨(adapter/tokenizer/model/done 등)
     */
    saveStage?: string | null;
    /**
     * Roughscore
     * 간이 점수(ROUGE 0~100 환산)
     */
    roughScore?: number | null;
    /**
     * Rouge1F1
     * 최종 ROUGE-1 F1 (0.0~1.0)
     */
    rouge1F1?: number | null;
    /**
     * Error
     * 에러 메시지(있을 때만)
     */
    error?: string | null;
}

/** HTTPValidationError */
export interface HTTPValidationErrorType {
    /** Detail */
    detail?: ValidationErrorType[];
}

/** ListResponse */
export interface ListResponseType {
    /** Items */
    items: UserOutType[];
    /** Total */
    total: number;
    /** Page */
    page: number;
    /** Page Size */
    page_size: number;
}

/** ModelLoadBody */
export interface ModelLoadBodyType {
    /**
     * Modelname
     * 로드/언로드할 모델 이름
     */
    modelName: string;
}

/** NewThreadResponse */
export interface NewThreadResponseType {
    thread: ThreadInfoType;
    /** Message */
    message?: string | null;
}

/** NewWorkspaceBody */
export interface NewWorkspaceBodyType {
    /** Name */
    name: string;
    /**
     * Similaritythreshold
     * @default 0.25
     */
    similarityThreshold?: number | null;
    /**
     * Temperature
     * @default 0.7
     */
    temperature?: number | null;
    /**
     * Chathistory
     * @default 20
     */
    chatHistory?: number | null;
    /**
     * Systemprompt
     * @default ""
     */
    systemPrompt?: string | null;
    /**
     * Queryrefusalresponse
     * @default "There is no information about this topic."
     */
    queryRefusalResponse?: string | null;
    /** Chatmode */
    chatMode?: string | null;
    /**
     * Topn
     * @default 4
     */
    topN?: number | null;
}

/** NewWorkspaceResponse */
export interface NewWorkspaceResponseType {
    workspace: WorkspaceType;
    /** Message */
    message: string;
}

/** NewWorkspaceThreadRequest */
export interface NewWorkspaceThreadRequestType {
    /**
     * Name
     * 새 스레드 이름
     * @minLength 1
     */
    name: string;
}

/** SecurityLevelSingleBody */
export interface SecurityLevelSingleBodyType {
    /**
     * Maxlevel
     * 최대 보안 레벨(>=1)
     * @min 1
     */
    maxLevel: number;
    /** Levels */
    levels?: Record<string, string | string[]>;
}

/** SingleIngestBody */
export interface SingleIngestBodyType {
    /** Pdfpath */
    pdfPath: string;
    /** Tasktypes */
    taskTypes?: ('doc_gen' | 'summary' | 'qna')[] | null;
    /** Workspaceid */
    workspaceId?: number | null;
}

/** StreamChatRequest */
export interface StreamChatRequestType {
    /** Provider */
    provider?: string | null;
    /** Model */
    model?: string | null;
    /** Message */
    message: string;
    /** Mode */
    mode?: string | null;
    /** Sessionid */
    sessionId?: string | null;
    /** Attachments */
    attachments?: AttachmentType[];
    /**
     * Reset
     * @default false
     */
    reset?: boolean | null;
}

/** SummaryRequest */
export interface SummaryRequestType {
    /** Provider */
    provider?: string | null;
    /** Model */
    model?: string | null;
    /** Systemprompt */
    systemPrompt?: string | null;
    /**
     * Originaltext
     * @default "텍스트원문"
     */
    originalText?: string | null;
    /**
     * Userprompt
     * @default "요청사항"
     */
    userPrompt?: string | null;
}

/** TempCleanupBody */
export interface TempCleanupBodyType {
    /** Workspaceslug */
    workspaceSlug?: string;
    /** Docids */
    docIds: string[] | null;
}

/** TemplateContentResponse */
export interface TemplateContentResponseInputType {
    /**
     * Name
     * @default "'business_trip' | 'report' | 'meeting'"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string | null;
    /** Variables */
    variables: RoutersCommonsDocGenTemplatesVariableItemType[];
}

/** TemplatePayload */
export interface TemplatePayloadType {
    /**
     * Name
     * @default "'business_trip' | 'report' | 'meeting'"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트트"
     */
    userPrompt?: string | null;
    /** Variables */
    variables: VariableItemRequestType[];
}

/** ThreadInfo */
export interface ThreadInfoType {
    /** Id */
    id: number;
    /** Name */
    name: string;
    /** Threadslug */
    threadSlug: string;
    /** Workspaceid */
    workspaceId: number;
}

/** ThreadUpdateRequest */
export interface ThreadUpdateRequestType {
    /**
     * Name
     * 새 스레드 이름
     * @minLength 1
     */
    name: string;
}

/** UpdateMetricsRequest */
export interface UpdateMetricsRequestType {
  /**
   * Reasoningduration
   * 추론 시간 (초)
   * @min 0
   */
  reasoningDuration: number;
}

/** UpdateMetricsRequest */
export interface UpdateMetricsRequestType {
  /**
   * Reasoningduration
   * 추론 시간 (초)
   * @min 0
   */
  reasoningDuration: number;
}

/** UpdatePromptBody */
export interface UpdatePromptBodyType {
    /** Title */
    title?: string | null;
    /** Prompt */
    prompt?: string | null;
    /** Userprompt */
    userPrompt?: string | null;
    /** Variables */
    variables?: PromptVariableType[] | null;
}

/** ValidationError */
export interface ValidationErrorType {
    /** Location */
    loc: (string | number)[];
    /** Message */
    msg: string;
    /** Error Type */
    type: string;
}

/** VariableItem */
export interface VariableItemOutputType {
    /** Id */
    id: number;
    /**
     * Type
     * @default "'start_date'| 'end_date' | 'date' | 'text' | 'textarea' | 'number'"
     */
    type?: string;
    /**
     * Key
     * @default "'시작일' | '종료일' | '날짜' | '작성자' | '요청사항' 등 사용자에게 표시될 부분 "
     */
    key?: string;
    /**
     * Value
     * @default "관리자 테스트 시 쓰일 예시 답안"
     */
    value?: string | null;
    /**
     * Description
     * @default "사용자에게 보여줄 설명"
     */
    description?: string;
    /**
     * Required
     * @default false
     */
    required?: boolean | null;
}

/** VariableItemRequest */
export interface VariableItemRequestType {
    /**
     * Type
     * @default "'start_date'| 'end_date' | 'date' | 'text' | 'textarea' | 'number'"
     */
    type?: string;
    /**
     * Key
     * @default "'시작일' | '종료일' | '날짜' | '작성자' | '요청사항' 등 사용자에게 표시될 부분 "
     */
    key?: string;
    /**
     * Value
     * @default "관리자 테스트 시 쓰일 예시 답안"
     */
    value?: string | null;
    /**
     * Description
     * @default "사용자에게 보여줄 설명"
     */
    description?: string;
    /**
     * Required
     * @default false
     */
    required?: boolean | null;
}

/** VectorSettingsBody */
export interface VectorSettingsBodyType {
    /**
     * Embeddingmodel
     * 임베딩 모델 키 (예: bge, embedding_bge_m3, qwen3_4b 등)
     */
    embeddingModel?: string | null;
    /**
     * Searchtype
     * 검색 방식 (hybrid | semantic | bm25)
     */
    searchType?: 'hybrid' | 'semantic' | 'bm25' | null;
    /**
     * Chunksize
     * 청크 토큰 크기 (기본 512)
     */
    chunkSize?: number | null;
    /**
     * Overlap
     * 청크 간 오버랩 토큰 수 (기본 64)
     */
    overlap?: number | null;
}

/** Workspace */
export interface WorkspaceType {
    /** Id */
    id: number;
    /** Category */
    category: string;
    /** Name */
    name: string;
    /** Slug */
    slug: string;
    /** Createdat */
    createdAt: string;
    /** Updatedat */
    UpdatedAt: string;
    /** Temperature */
    temperature: number;
    /** Chathistory */
    chatHistory: number;
    /** Systemprompt */
    systemPrompt: string;
}

/** WorkspaceDetailResponse */
export interface WorkspaceDetailResponseType {
    /** Id */
    id: number;
    /** Name */
    name: string;
    /** Category */
    category: string;
    /** Slug */
    slug: string;
    /** Createdat */
    createdAt: string;
    /** Updatedat */
    updatedAt: string;
    /** Temperature */
    temperature?: number | null;
    /** Chathistory */
    chatHistory: number;
    /** Provider */
    provider?: string | null;
    /** Chatmodel */
    chatModel?: string | null;
    /** Chatmode */
    chatMode?: string | null;
    /** Queryrefusalresponse */
    queryRefusalResponse?: string | null;
    /**
     * Systemprompt
     * @default ""
     */
    systemPrompt?: string | null;
    /** Vectorsearchmode */
    vectorSearchMode?: string | null;
    /** Topn */
    topN?: number | null;
    /** Similaritythreshold */
    similarityThreshold?: number | null;
    /** Vectorcount */
    vectorCount?: number | null;
}

/** WorkspaceListItem */
export interface WorkspaceListItemType {
    /** Id */
    id: number;
    /** Category */
    category: string;
    /** Name */
    name: string;
    /** Slug */
    slug: string;
    /** Createdat */
    createdAt: string;
    /** Updatedat */
    UpdatedAt: string;
    /** Temperature */
    temperature: number;
    /** Chathistory */
    chatHistory: number;
    /** Systemprompt */
    systemPrompt: string;
    /**
     * Threads
     * @default []
     */
    threads?: any[];
}

/** WorkspaceListResponse */
export interface WorkspaceListResponseType {
    /** Workspaces */
    workspaces: WorkspaceListItemType[];
}

/** WorkspaceNameUpdateBody */
export interface WorkspaceNameUpdateBodyType {
    /** Name */
    name: string;
}

/** WorkspaceUpdateBody */
export interface WorkspaceUpdateBodyType {
    /** Temperature */
    temperature?: number | null;
    /** Chathistory */
    chatHistory?: number | null;
    /**
     * Systemprompt
     * @default ""
     */
    systemPrompt?: string | null;
    /** Provider */
    provider?: string | null;
    /** Vectorsearchmode */
    vectorSearchMode?: string | null;
    /**
     * Similaritythreshold
     * @default 0.25
     */
    similarityThreshold?: number | null;
    /**
     * Topn
     * @default 4
     */
    topN?: number | null;
    /** Queryrefusalresponse */
    queryRefusalResponse: string | null;
}

/** WorkspaceUpdateResponse */
export interface WorkspaceUpdateResponseType {
    /**
     * Message
     * @default ""
     */
    message?: string | null;
}

/** DeleteFilesBody */
export interface RoutersAdminManageTestLLMApiDeleteFilesBodyType {
    /** Filenames */
    fileNames: string[];
}

/**
 * DeleteFilesBody
 * @example {"filesToDelete":["81._부정청탁및금품등수수의신고사무처리에관한내규_20191128.pdf"],"taskType":"qna"}
 */
export interface RoutersAdminManageVatorDBApiDeleteFilesBodyType {
    /**
     * Filestodelete
     * 삭제할 파일 이름 배열 (예: ['사규.pdf','보도자료_20240101.pdf'])
     */
    filesToDelete: string[];
    /**
     * Tasktype
     * 지정 시 해당 작업유형 데이터만 삭제. 미지정 시 전체 작업유형에서 삭제
     */
    taskType?: 'doc_gen' | 'summary' | 'qna' | null;
}

/** TemplateContentResponse */
export interface RoutersCommonsDocGenTemplatesTemplateContentResponseOutputType {
    /**
     * Name
     * @default "'business_trip' | 'report' | 'meeting'"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string | null;
    /** Variables */
    variables: VariableItemOutputType[];
}

/** TemplateListItem */
export interface RoutersCommonsDocGenTemplatesTemplateListItemType {
    /** Id */
    id: number;
    /**
     * Name
     * @default "'business_trip' | 'report' | 'meeting'"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string | null;
    /** Variables */
    variables: VariableItemOutputType[];
}

/** TemplateListResponse */
export interface RoutersCommonsDocGenTemplatesTemplateListResponseType {
    /** Templates */
    templates: RoutersCommonsDocGenTemplatesTemplateListItemType[];
}

/** VariableItem */
export interface RoutersCommonsDocGenTemplatesVariableItemType {
    /** Id */
    id: number;
    /**
     * Type
     * @default "'start_date'| 'end_date' | 'date' | 'text' | 'textarea' | 'number'"
     */
    type?: string;
    /**
     * Key
     * @default "'시작일' | '종료일' | '날짜' | '작성자' | '요청사항' 등 사용자에게 표시될 부분 "
     */
    key?: string;
    /**
     * Value
     * @default "관리자 테스트 시 쓰일 예시 답안"
     */
    value?: string | null;
    /**
     * Description
     * @default "사용자에게 보여줄 설명"
     */
    description?: string;
    /**
     * Required
     * @default false
     */
    required?: boolean | null;
}

/** CreateTemplateRequest */
export interface RoutersCommonsQaTemplatesCreateTemplateRequestType {
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string | null;
}

/** TemplateContentResponse */
export interface RoutersCommonsQaTemplatesTemplateContentResponseType {
    /** Id */
    id: number;
    /**
     * Name
     * @default "qa_prompt"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string | null;
}

/** TemplateListResponse */
export interface RoutersCommonsQaTemplatesTemplateListResponseType {
    /** Templates */
    templates: RoutersCommonsQaTemplatesTemplateContentResponseType[];
}

/** CreateTemplateRequest */
export interface RoutersCommonsSummaryTemplatesCreateTemplateRequestType {
    /**
     * Systemprompt
     * @default "(require)시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "(require)유저 프롬프트"
     */
    userPrompt?: string;
}

/** TemplateContentResponse */
export interface RoutersCommonsSummaryTemplatesTemplateContentResponseType {
    /** Id */
    id: number;
    /**
     * Name
     * @default "프롬프트 name"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string;
}

/** TemplateListItem */
export interface RoutersCommonsSummaryTemplatesTemplateListItemType {
    /** Id */
    id: number;
    /**
     * Name
     * @default "이름"
     */
    name?: string;
    /**
     * Systemprompt
     * @default "시스템 프롬프트"
     */
    systemPrompt?: string;
    /**
     * Userprompt
     * @default "유저 프롬프트"
     */
    userPrompt?: string;
}

/** TemplateListResponse */
export interface RoutersCommonsSummaryTemplatesTemplateListResponseType {
    /** Templates */
    templates: RoutersCommonsSummaryTemplatesTemplateListItemType[];
}

/** VariableItem */
export interface RoutersUsersWorkspaceChatVariableItemType {
    /** Key */
    key: string;
    /** Value */
    value: string;
}

import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, HeadersDefaults, ResponseType } from 'axios';
import axios from 'axios';

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams extends Omit<AxiosRequestConfig, 'data' | 'params' | 'url' | 'responseType'> {
    /** set parameter to `true` for call `securityWorker` for this request */
    secure?: boolean;
    /** request path */
    path: string;
    /** content type of request body */
    type?: ContentType;
    /** query params */
    query?: QueryParamsType;
    /** format of response (i.e. response.json() -> format: "json") */
    format?: ResponseType;
    /** request body */
    body?: unknown;
}

export type RequestParams = Omit<FullRequestParams, 'body' | 'method' | 'query' | 'path'>;

export interface ApiConfig<SecurityDataType = unknown> extends Omit<AxiosRequestConfig, 'data' | 'cancelToken'> {
    securityWorker?: (securityData: SecurityDataType | null) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
    secure?: boolean;
    format?: ResponseType;
}

export enum ContentType {
    Json = 'application/json',
    JsonApi = 'application/vnd.api+json',
    FormData = 'multipart/form-data',
    UrlEncoded = 'application/x-www-form-urlencoded',
    Text = 'text/plain',
}

export class HttpClient<SecurityDataType = unknown> {
    public instance: AxiosInstance;
    private securityData: SecurityDataType | null = null;
    private securityWorker?: ApiConfig<SecurityDataType>['securityWorker'];
    private secure?: boolean;
    private format?: ResponseType;

    constructor({ securityWorker, secure, format, ...axiosConfig }: ApiConfig<SecurityDataType> = {}) {
        this.instance = axios.create({
            ...axiosConfig,
            baseURL: axiosConfig.baseURL || '',
        });
        this.secure = secure;
        this.format = format;
        this.securityWorker = securityWorker;
    }

    public setSecurityData = (data: SecurityDataType | null) => {
        this.securityData = data;
    };

    protected mergeRequestParams(params1: AxiosRequestConfig, params2?: AxiosRequestConfig): AxiosRequestConfig {
        const method = params1.method || (params2 && params2.method);

        return {
            ...this.instance.defaults,
            ...params1,
            ...(params2 || {}),
            headers: {
                ...((method && this.instance.defaults.headers[method.toLowerCase() as keyof HeadersDefaults]) || {}),
                ...(params1.headers || {}),
                ...((params2 && params2.headers) || {}),
            },
        };
    }

    protected stringifyFormItem(formItem: unknown) {
        if (typeof formItem === 'object' && formItem !== null) {
            return JSON.stringify(formItem);
        } else {
            return `${formItem}`;
        }
    }

    protected createFormData(input: Record<string, unknown>): FormData {
        if (input instanceof FormData) {
            return input;
        }
        return Object.keys(input || {}).reduce((formData, key) => {
            const property = input[key];
            const propertyContent: any[] = property instanceof Array ? property : [property];

            for (const formItem of propertyContent) {
                const isFileType = formItem instanceof Blob || formItem instanceof File;
                formData.append(key, isFileType ? formItem : this.stringifyFormItem(formItem));
            }

            return formData;
        }, new FormData());
    }

    public request = async <T = any, _E = any>({ secure, path, type, query, format, body, ...params }: FullRequestParams): Promise<AxiosResponse<T>> => {
        const secureParams =
            ((typeof secure === 'boolean' ? secure : this.secure) && this.securityWorker && (await this.securityWorker(this.securityData))) || {};
        const requestParams = this.mergeRequestParams(params, secureParams);
        const responseFormat = format || this.format || undefined;

        if (type === ContentType.FormData && body && body !== null && typeof body === 'object') {
            body = this.createFormData(body as Record<string, unknown>);
        }

        if (type === ContentType.Text && body && body !== null && typeof body !== 'string') {
            body = JSON.stringify(body);
        }

        return this.instance.request({
            ...requestParams,
            headers: {
                ...(requestParams.headers || {}),
                ...(type ? { 'Content-Type': type } : {}),
            },
            params: query,
            responseType: responseFormat,
            data: body,
            url: path,
        });
    };
}

/**
 * @title FastAPI
 * @version 0.1.0
 */
export class Api<SecurityDataType extends unknown> extends HttpClient<SecurityDataType> {
    /**
     * No description
     *
     * @name ReadRootGet
     * @summary Read Root
     * @request GET:/
     */
    readRootGet = (params: RequestParams = {}) =>
        this.request<any, any>({
            path: `/`,
            method: 'GET',
            format: 'json',
            ...params,
        });

    v1 = {
        /**
         * @description 로그인한 사용자의 워크스페이스 목록 조회
         *
         * @tags Workspace
         * @name ListAllWorkspacesV1WorkspacesGet
         * @summary 로그인한 사용자의 워크스페이스 목록 조회
         * @request GET:/v1/workspaces
         */
        listAllWorkspacesV1WorkspacesGet: (params: RequestParams = {}) =>
            this.request<WorkspaceListResponseType, any>({
                path: `/v1/workspaces`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Document
         * @name UploadEndpointV1DocumentUploadPost
         * @summary 새 파일 업로드 및 (옵션) 워크스페이스 임베딩 준비
         * @request POST:/v1/document/upload
         */
        uploadEndpointV1DocumentUploadPost: (data: BodyUploadEndpointV1DocumentUploadPostType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/document/upload`,
                method: 'POST',
                body: data,
                type: ContentType.FormData,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Document
         * @name TempCleanupEndpointV1DocumentDeleteDocumentsDelete
         * @summary 서버문서 삭제 / 워크스페이스 문서+임베딩 삭제 || 임시 문서 삭제
         * @request DELETE:/v1/document/delete-documents
         */
        tempCleanupEndpointV1DocumentDeleteDocumentsDelete: (data: TempCleanupBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/document/delete-documents`,
                method: 'DELETE',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace
         * @name CreateNewWorkspaceV1WorkspaceNewPost
         * @summary 새로운 워크스페이스 생성
         * @request POST:/v1/workspace/new
         */
        createNewWorkspaceV1WorkspaceNewPost: (
            query: {
                /**
                 * Category
                 * 카테고리
                 * @pattern ^(qa|doc_gen|summary)$
                 */
                category: string;
            },
            data: NewWorkspaceBodyType,
            params: RequestParams = {}
        ) =>
            this.request<NewWorkspaceResponseType, HTTPValidationErrorType>({
                path: `/v1/workspace/new`,
                method: 'POST',
                query: query,
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace
         * @name GetWorkspaceBySlugV1WorkspaceSlugGet
         * @summary 워크스페이스 상세 조회
         * @request GET:/v1/workspace/{slug}
         */
        getWorkspaceBySlugV1WorkspaceSlugGet: (slug: string, params: RequestParams = {}) =>
            this.request<WorkspaceDetailResponseType, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace
         * @name DeleteWorkspaceV1WorkspaceSlugDelete
         * @summary 워크스페이스 삭제
         * @request DELETE:/v1/workspace/{slug}
         */
        deleteWorkspaceV1WorkspaceSlugDelete: (slug: string, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}`,
                method: 'DELETE',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags workspace
         * @name UpdateWorkspaceV1WorkspaceSlugUpdatePost
         * @summary 워크스페이스 업데이트
         * @request POST:/v1/workspace/{slug}/update
         */
        updateWorkspaceV1WorkspaceSlugUpdatePost: (slug: string, data: WorkspaceUpdateBodyType, params: RequestParams = {}) =>
            this.request<WorkspaceUpdateResponseType, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/update`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description 각 워크스페이스에 등록된 documents를 반환한다. TODO : 유저 정보도 넣어야하나?
         *
         * @tags Workspace
         * @name ListWorkspaceDocumentsV1WorkspaceSlugDocumentsGet
         * @summary 워크스페이스 별 인스턴스에 로컬로 저장된 모든 문서 목록
         * @request GET:/v1/workspace/{slug}/documents
         */
        listWorkspaceDocumentsV1WorkspaceSlugDocumentsGet: (slug: string, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/documents`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace Chat
         * @name StreamChatQaEndpointV1WorkspaceSlugThreadThreadSlugStreamChatPost
         * @summary QnA 스트리밍 채팅 실행
         * @request POST:/v1/workspace/{slug}/thread/{thread_slug}/stream-chat
         */
        streamChatQaEndpointV1WorkspaceSlugThreadThreadSlugStreamChatPost: (
            slug: string,
            threadSlug: string,
            data: StreamChatRequestType,
            query?: {
                /**
                 * Category
                 * @default "qa"
                 */
                category?: string;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/thread/${threadSlug}/stream-chat`,
                method: 'POST',
                query: query,
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace Chat
         * @name SummaryStreamEndpointV1WorkspaceSlugSummaryStreamPost
         * @summary 문서 요약 실행 (스트리밍)
         * @request POST:/v1/workspace/{slug}/summary/stream
         */
        summaryStreamEndpointV1WorkspaceSlugSummaryStreamPost: (slug: string, data: SummaryRequestType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/summary/stream`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace Chat
         * @name DocGenStreamEndpointV1WorkspaceSlugDocGenStreamPost
         * @summary 문서 생성 실행 (스트리밍)
         * @request POST:/v1/workspace/{slug}/doc-gen/stream
         */
        docGenStreamEndpointV1WorkspaceSlugDocGenStreamPost: (slug: string, data: DocGenRequestType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/doc-gen/stream`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description 프론트엔드에서 계산한 reasoning_duration을 업데이트
         *
         * @tags Workspace Chat
         * @name UpdateChatMetricsEndpointV1WorkspaceSlugChatChatIdMetricsPatch
         * @summary 채팅 메트릭 업데이트
         * @request PATCH:/v1/workspace/{slug}/chat/{chat_id}/metrics
         */
        updateChatMetricsEndpointV1WorkspaceSlugChatChatIdMetricsPatch: (
            chatId: number,
            slug: string,
            data: UpdateMetricsRequestType,
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/chat/${chatId}/metrics`,
                method: 'PATCH',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

    /**
     * No description
     *
     * @tags Workspace Thread
     * @name GetWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet
     * @summary 워크스페이스에서 쓰레드채팅 히스토리 조회
     * @request GET:/v1/workspace/{slug}/thread/{thread_slug}/chats
     */
    getWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet: (
      slug: string,
      threadSlug: string,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/workspace/${slug}/thread/${threadSlug}/chats`,
        method: "GET",
        format: "json",
        ...params,
      }),

        /**
         * No description
         *
         * @tags Workspace Thread
         * @name UpdateWorkspaceThreadNameV1WorkspaceSlugThreadThreadSlugUpdatePost
         * @summary 워크스페이스의 스레드 이름 업데이트
         * @request POST:/v1/workspace/{slug}/thread/{thread_slug}/update
         */
        updateWorkspaceThreadNameV1WorkspaceSlugThreadThreadSlugUpdatePost: (
            slug: string,
            threadSlug: string,
            data: ThreadUpdateRequestType,
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/thread/${threadSlug}/update`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace Thread
         * @name CreateNewWorkspaceThreadV1WorkspaceSlugNewThreadPost
         * @summary 워크스페이스에 새로운 스레드 생성
         * @request POST:/v1/workspace/{slug}/new-thread
         */
        createNewWorkspaceThreadV1WorkspaceSlugNewThreadPost: (slug: string, data: NewWorkspaceThreadRequestType, params: RequestParams = {}) =>
            this.request<NewThreadResponseType, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/new-thread`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Workspace Thread
         * @name DeleteWorkspaceThreadV1WorkspaceSlugThreadThreadSlugDeleteDelete
         * @summary 스레드 삭제
         * @request DELETE:/v1/workspace/{slug}/thread/{thread_slug}/delete
         */
        deleteWorkspaceThreadV1WorkspaceSlugThreadThreadSlugDeleteDelete: (slug: string, threadSlug: string, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/thread/${threadSlug}/delete`,
                method: 'DELETE',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name ReadVectorSettingsV1AdminVectorSettingsGet
         * @summary 현재 벡터 설정(임베딩 모델/검색 방식) 조회
         * @request GET:/v1/admin/vector/settings
         */
        readVectorSettingsV1AdminVectorSettingsGet: (params: RequestParams = {}) =>
            this.request<any, void>({
                path: `/v1/admin/vector/settings`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name UpdateVectorSettingsV1AdminVectorSettingsPost
         * @summary 0. 벡터 설정(모델/검색/청크) 업데이트
         * @request POST:/v1/admin/vector/settings
         */
        updateVectorSettingsV1AdminVectorSettingsPost: (data: VectorSettingsBodyType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/settings`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name SetSecurityLevelsOneV1AdminVectorSecurityLevelsTaskTypePost
         * @summary 1. 작업유형별 보안레벨 규칙 '개별' 저장(doc_gen/summary/qna 중 하나)
         * @request POST:/v1/admin/vector/security-levels/{taskType}
         */
        setSecurityLevelsOneV1AdminVectorSecurityLevelsTaskTypePost: (
            taskType: 'doc_gen' | 'summary' | 'qna',
            data: SecurityLevelSingleBodyType,
            params: RequestParams = {}
        ) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/security-levels/${taskType}`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name GetSecurityLevelsV1AdminVectorSecurityLevelsGet
         * @summary 보안레벨 규칙 조회(전체 또는 특정 작업유형)
         * @request GET:/v1/admin/vector/security-levels
         */
        getSecurityLevelsV1AdminVectorSecurityLevelsGet: (
            query?: {
                /** Tasktype */
                taskType?: 'doc_gen' | 'summary' | 'qna' | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/security-levels`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name UploadRawFileV1AdminVectorUploadFilePost
         * @summary 2. 파일 업로드(row_data)
         * @request POST:/v1/admin/vector/upload-file
         */
        uploadRawFileV1AdminVectorUploadFilePost: (data: BodyUploadRawFileV1AdminVectorUploadFilePostType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/upload-file`,
                method: 'POST',
                body: data,
                type: ContentType.FormData,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name RagExtractEndpointV1AdminVectorExtractPost
         * @summary 3. [전처리 부분] row_data의 다양한 문서를 텍스트/표로 추출 + 작업유형별 보안레벨 산정(meta 반영)
         * @request POST:/v1/admin/vector/extract
         */
        ragExtractEndpointV1AdminVectorExtractPost: (params: RequestParams = {}) =>
            this.request<any, void>({
                path: `/v1/admin/vector/extract`,
                method: 'POST',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name RagIngestEndpointV1AdminVectorUploadAllPost
         * @summary 4. (설정된 청크/오버랩으로) 모든 작업유형 인제스트
         * @request POST:/v1/admin/vector/upload-all
         */
        ragIngestEndpointV1AdminVectorUploadAllPost: (params: RequestParams = {}) =>
            this.request<any, void>({
                path: `/v1/admin/vector/upload-all`,
                method: 'POST',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name RagIngestOneEndpointV1AdminVectorUploadOnePost
         * @summary 단일 PDF 인제스트(선택 작업유형 지정 가능)
         * @request POST:/v1/admin/vector/upload-one
         */
        ragIngestOneEndpointV1AdminVectorUploadOnePost: (data: SingleIngestBodyType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/upload-one`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name RagSearchEndpointV1AdminVectorExecutePost
         * @summary 관리자 검색
         * @request POST:/v1/admin/vector/execute
         */
        ragSearchEndpointV1AdminVectorExecutePost: (data: ExecuteBodyType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/execute`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name UserRagSearchEndpointV1UserVectorExecutePost
         * @summary 사용자 검색
         * @request POST:/v1/user/vector/execute
         */
        userRagSearchEndpointV1UserVectorExecutePost: (data: ExecuteBodyType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/user/vector/execute`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name ListVectorFilesEndpointV1AdminVectorFilesGet
         * @summary 인덱싱된 파일 목록(작업유형별 집계) 조회
         * @request GET:/v1/admin/vector/files
         */
        listVectorFilesEndpointV1AdminVectorFilesGet: (
            query?: {
                /**
                 * Limit
                 * @min 1
                 * @max 16384
                 * @default 1000
                 */
                limit?: number;
                /**
                 * Offset
                 * @min 0
                 * @default 0
                 */
                offset?: number;
                /**
                 * Q
                 * 파일명 부분검색
                 */
                q?: string | null;
                /** Tasktype */
                taskType?: 'doc_gen' | 'summary' | 'qna' | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/files`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name ListVectorFilesOverviewV1AdminVectorFilesOverviewGet
         * @summary 작업유형·보안레벨별 집계 + 파일 리스트
         * @request GET:/v1/admin/vector/files/overview
         */
        listVectorFilesOverviewV1AdminVectorFilesOverviewGet: (params: RequestParams = {}) =>
            this.request<any, void>({
                path: `/v1/admin/vector/files/overview`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name DeleteVectorFilesPostV1AdminVectorDeletePost
         * @summary [POST] 파일 이름 목록(doc_id 스템) 기반 삭제. taskType 지정 시 해당 작업유형만 삭제
         * @request POST:/v1/admin/vector/delete
         */
        deleteVectorFilesPostV1AdminVectorDeletePost: (data: RoutersAdminManageVatorDBApiDeleteFilesBodyType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/delete`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name DeleteVectorFilesV1AdminVectorDeleteDelete
         * @summary 파일 이름 목록(doc_id 스템) 기반 삭제. taskType 지정 시 해당 작업유형만 삭제
         * @request DELETE:/v1/admin/vector/delete
         */
        deleteVectorFilesV1AdminVectorDeleteDelete: (data: RoutersAdminManageVatorDBApiDeleteFilesBodyType, params: RequestParams = {}) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/delete`,
                method: 'DELETE',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name RagDeleteDbEndpointV1AdminVectorDeleteAllPost
         * @summary Milvus 서버 컬렉션 전체 삭제(초기화)
         * @request POST:/v1/admin/vector/delete-all
         */
        ragDeleteDbEndpointV1AdminVectorDeleteAllPost: (params: RequestParams = {}) =>
            this.request<any, void>({
                path: `/v1/admin/vector/delete-all`,
                method: 'POST',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Document - RAG
         * @name OverrideLevelsUploadFormV1AdminVectorOverrideLevelsUploadPost
         * @summary -- 단일 파일 올리기
         * @request POST:/v1/admin/vector/override-levels-upload
         */
        overrideLevelsUploadFormV1AdminVectorOverrideLevelsUploadPost: (
            data: BodyOverrideLevelsUploadFormV1AdminVectorOverrideLevelsUploadPostType,
            params: RequestParams = {}
        ) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/vector/override-levels-upload`,
                method: 'POST',
                body: data,
                type: ContentType.FormData,
                format: 'json',
                ...params,
            }),

        /**
         * @description 사용자가 채팅 응답에 좋아요/싫어요를 누를 때 호출됩니다. 피드백 데이터는 CSV 파일에 저장되며, 파인튜닝 학습 데이터로 사용됩니다.
         *
         * @tags Chat Feedback
         * @name SaveFeedbackEndpointV1WorkspaceSlugChatFeedbackPost
         * @summary 채팅 피드백 저장 (좋아요/싫어요)
         * @request POST:/v1/workspace/{slug}/chat/feedback
         */
        saveFeedbackEndpointV1WorkspaceSlugChatFeedbackPost: (
            slug: string,
            query: {
                /**
                 * Category
                 * 카테고리
                 * @pattern ^(qa|doc_gen|summary)$
                 */
                category: string;
                /**
                 * Subcategory
                 * 서브카테고리 (doc_gen: meeting, business_trip, report)
                 */
                subcategory?: string | null;
            },
            data: ChatFeedbackRequestType,
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/chat/feedback`,
                method: 'POST',
                query: query,
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description 저장된 피드백 CSV 파일 목록을 조회합니다. 각 파일의 메타데이터와 누적된 피드백 개수를 확인할 수 있습니다.
         *
         * @tags Chat Feedback
         * @name ListFeedbacksEndpointV1WorkspaceChatFeedbackListGet
         * @summary 저장된 피드백 파일 목록 조회
         * @request GET:/v1/workspace/chat/feedback/list
         */
        listFeedbacksEndpointV1WorkspaceChatFeedbackListGet: (
            query: {
                /**
                 * Prompt Id
                 * 프롬프트 ID 필터
                 */
                prompt_id?: number | null;
                /**
                 * Category
                 * 카테고리
                 * @pattern ^(qa|doc_gen|summary)$
                 */
                category: string;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/chat/feedback/list`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * @description 저장된 피드백 CSV 파일을 다운로드합니다. 파인튜닝 학습에 사용할 수 있습니다.
         *
         * @tags Chat Feedback
         * @name DownloadFeedbackEndpointV1WorkspaceChatFeedbackFeedbackIdDownloadGet
         * @summary 피드백 CSV 파일 다운로드
         * @request GET:/v1/workspace/chat/feedback/{feedback_id}/download
         */
        downloadFeedbackEndpointV1WorkspaceChatFeedbackFeedbackIdDownloadGet: (feedbackId: number, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/chat/feedback/${feedbackId}/download`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM - FineTuning
         * @name LaunchFineTuningV1AdminLlmFineTuningPost
         * @summary 파인튜닝 실행(텍스트 파라미터 + 학습 파일 업로드)
         * @request POST:/v1/admin/llm/fine-tuning
         */
        launchFineTuningV1AdminLlmFineTuningPost: (data: BodyLaunchFineTuningV1AdminLlmFineTuningPostType, params: RequestParams = {}) =>
            this.request<FineTuneLaunchResponseType, void | HTTPValidationErrorType>({
                path: `/v1/admin/llm/fine-tuning`,
                method: 'POST',
                body: data,
                type: ContentType.FormData,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM - FineTuning
         * @name ReadFineTuningStatusV1AdminLlmFineTuningGet
         * @summary 파인튜닝 진행 상태 조회
         * @request GET:/v1/admin/llm/fine-tuning
         */
        readFineTuningStatusV1AdminLlmFineTuningGet: (
            query: {
                /**
                 * Jobid
                 * 조회할 작업 ID
                 */
                jobId: string;
            },
            params: RequestParams = {}
        ) =>
            this.request<FineTuneStatusResponseType, void | HTTPValidationErrorType>({
                path: `/v1/admin/llm/fine-tuning`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM - FineTuning
         * @name FeedbackDatasetsV1AdminLlmFeedbackDatasetsGet
         * @summary 피드백 CSV 목록/다운로드 (단일 API)
         * @request GET:/v1/admin/llm/feedback-datasets
         */
        feedbackDatasetsV1AdminLlmFeedbackDatasetsGet: (
            query?: {
                /**
                 * File
                 * 다운로드할 파일명(basename만). 예: feedback_qa_p0.csv
                 */
                file?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, void | HTTPValidationErrorType>({
                path: `/v1/admin/llm/feedback-datasets`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM load settings
         * @name ModelListV1AdminLlmSettingsModelListGet
         * @summary 모델 목록과 로드/활성 상태 조회 (카테고리/서브테스크별)
         * @request GET:/v1/admin/llm/settings/model-list
         */
        modelListV1AdminLlmSettingsModelListGet: (
            query: {
                /**
                 * Category
                 * qa | doc_gen | summary | base | all
                 */
                category: string;
                /**
                 * Subcategory
                 * doc_gen 서브테스크(=template.name, 예: '출장계획서')
                 */
                subcategory?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/model-list`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM load settings
         * @name ModelLoadV1AdminLlmSettingsModelLoadPost
         * @summary 모델명을 기준으로 로드 (베이스 모델은 모든 카테고리에 로드로 간주)
         * @request POST:/v1/admin/llm/settings/model-load
         */
        modelLoadV1AdminLlmSettingsModelLoadPost: (data: ModelLoadBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/model-load`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM load settings
         * @name ModelUnloadV1AdminLlmSettingsModelUnloadPost
         * @summary 모델명을 기준으로 명시적 언로드
         * @request POST:/v1/admin/llm/settings/model-unload
         */
        modelUnloadV1AdminLlmSettingsModelUnloadPost: (data: ModelLoadBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/model-unload`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM load settings
         * @name GetPromptsV1AdminLlmPromptsGet
         * @summary 카테고리/서브테스크별 프롬프트 목록 조회(읽기 전용)
         * @request GET:/v1/admin/llm/prompts
         */
        getPromptsV1AdminLlmPromptsGet: (
            query: {
                /**
                 * Category
                 * doc_gen | summary | qa
                 */
                category: string;
                /**
                 * Subtask
                 * doc_gen 전용: report | travel_plan | meeting_minutes 등
                 */
                subtask?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompts`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * @description Qwen2.5-7B-Instruct-1M gpt-oss-20b Qwen3-14B Qwen3-8B bge_m3 qwen3_0_6b qwen3_4b body 예: { "modelName": "gpt-oss-20b" }
         *
         * @tags Admin LLM load settings
         * @name ModelDeleteV1AdminLlmSettingsModelDeletePost
         * @summary 모델 삭제(DB + 디스크). 기본: 모델 디렉터리만 제거, LORA의 base는 보존
         * @request POST:/v1/admin/llm/settings/model-delete
         */
        modelDeleteV1AdminLlmSettingsModelDeletePost: (data: DeleteModelBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/model-delete`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Test LLM
         * @name GetFilesRouteV1TestLlmFilesGet
         * @summary 공유 테스트 세션의 원본 파일 목록 조회 (val_data)
         * @request GET:/v1/test/llm/files
         */
        getFilesRouteV1TestLlmFilesGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/test/llm/files`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Test LLM
         * @name DeleteFilesRouteV1TestLlmFilesDelete
         * @summary 공유 테스트 세션에서 원본 파일 삭제(인덱스에서도 제거)
         * @request DELETE:/v1/test/llm/files
         */
        deleteFilesRouteV1TestLlmFilesDelete: (data: RoutersAdminManageTestLLMApiDeleteFilesBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/test/llm/files`,
                method: 'DELETE',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Test LLM
         * @name UploadFilesRouteV1TestLlmFilesUploadPost
         * @summary 공유 테스트 세션에 원본 파일 업로드 + 인제스트
         * @request POST:/v1/test/llm/files/upload
         */
        uploadFilesRouteV1TestLlmFilesUploadPost: (data: BodyUploadFilesRouteV1TestLlmFilesUploadPostType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/test/llm/files/upload`,
                method: 'POST',
                body: data,
                type: ContentType.FormData,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Test LLM
         * @name EnsureEvalRouteV1TestLlmRunsEnsureUploadPost
         * @summary 공유 세션 전체에서 RAG+LLM 실행 후 저장. 동일 (category, subcategory, promptId, modelName) 이력이 있으면 DB 결과 재사용
         * @request POST:/v1/test/llm/runs/ensure-upload
         */
        ensureEvalRouteV1TestLlmRunsEnsureUploadPost: (data: EnsureEvalBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/test/llm/runs/ensure-upload`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Test LLM
         * @name DeleteRunsRouteV1TestLlmRunsDelete
         * @summary 과거 답 삭제. runId 또는 (category, subcategory, promptId, modelName) 조합으로 삭제
         * @request DELETE:/v1/test/llm/runs
         */
        deleteRunsRouteV1TestLlmRunsDelete: (data: DeleteRunsBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/test/llm/runs`,
                method: 'DELETE',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description 회사에서 넘어온 ID/PW로 로그인 및 세션 생성
         *
         * @tags SSO
         * @name SsoLoginV1SsoLoginPost
         * @summary Sso Login
         * @request POST:/v1/sso/login
         */
        ssoLoginV1SsoLoginPost: (data: CompanyUserInfoType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/sso/login`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description 현재 세션 정보 확인
         *
         * @tags SSO
         * @name GetSessionInfoV1SsoSessionInfoGet
         * @summary Get Session Info
         * @request GET:/v1/sso/session-info
         */
        getSessionInfoV1SsoSessionInfoGet: (params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/sso/session-info`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * @description 로그아웃
         *
         * @tags SSO
         * @name LogoutV1SsoLogoutPost
         * @summary Logout
         * @request POST:/v1/sso/logout
         */
        logoutV1SsoLogoutPost: (params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/sso/logout`,
                method: 'POST',
                format: 'json',
                ...params,
            }),

        /**
         * @description 활성 세션 목록 (관리용)
         *
         * @tags SSO
         * @name ListActiveSessionsV1SsoActiveSessionsGet
         * @summary List Active Sessions
         * @request GET:/v1/sso/active-sessions
         */
        listActiveSessionsV1SsoActiveSessionsGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/sso/active-sessions`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags summary
         * @name ListSummaryTemplatesRouteV1SummaryTemplatesIsDefaultGet
         * @summary 사용자용 | 요약용 템플릿 전체 목록(상세 포함)
         * @request GET:/v1/summary/templates/is_default
         */
        listSummaryTemplatesRouteV1SummaryTemplatesIsDefaultGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsSummaryTemplatesTemplateListResponseType, any>({
                path: `/v1/summary/templates/is_default`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags summary
         * @name ListSummaryTemplatesRouteV1SummaryTemplatesAllGet
         * @summary 관리자용 | 요약용 템플릿 전체 목록(상세 포함)
         * @request GET:/v1/summary/templates/all
         */
        listSummaryTemplatesRouteV1SummaryTemplatesAllGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsSummaryTemplatesTemplateListResponseType, any>({
                path: `/v1/summary/templates/all`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags summary
         * @name GetSummaryTemplateRouteV1SummaryTemplateTemplateIdGet
         * @summary 선택 템플릿 콘텐츠 조회
         * @request GET:/v1/summary/template/{template_id}
         */
        getSummaryTemplateRouteV1SummaryTemplateTemplateIdGet: (templateId: number, params: RequestParams = {}) =>
            this.request<RoutersCommonsSummaryTemplatesTemplateContentResponseType, HTTPValidationErrorType>({
                path: `/v1/summary/template/${templateId}`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags summary
         * @name UpdateSummaryTemplateRouteV1SummaryTemplateTemplateIdPut
         * @summary 관리자용 | 요약 템플릿 수정
         * @request PUT:/v1/summary/template/{template_id}
         */
        updateSummaryTemplateRouteV1SummaryTemplateTemplateIdPut: (
            templateId: number,
            data: RoutersCommonsSummaryTemplatesCreateTemplateRequestType,
            params: RequestParams = {}
        ) =>
            this.request<RoutersCommonsSummaryTemplatesTemplateContentResponseType, HTTPValidationErrorType>({
                path: `/v1/summary/template/${templateId}`,
                method: 'PUT',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags summary
         * @name DeleteSummaryTemplateRouteV1SummaryTemplateTemplateIdDelete
         * @summary 관리자용 | 요약 템플릿 삭제
         * @request DELETE:/v1/summary/template/{template_id}
         */
        deleteSummaryTemplateRouteV1SummaryTemplateTemplateIdDelete: (templateId: number, params: RequestParams = {}) =>
            this.request<void, HTTPValidationErrorType>({
                path: `/v1/summary/template/${templateId}`,
                method: 'DELETE',
                ...params,
            }),

        /**
         * No description
         *
         * @tags summary
         * @name CreateQaSystemPromptV1SummaryTemplatePost
         * @summary 관리자용 | QA 시스템 프롬프트 생성
         * @request POST:/v1/summary/template
         */
        createQaSystemPromptV1SummaryTemplatePost: (data: RoutersCommonsSummaryTemplatesCreateTemplateRequestType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/summary/template`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name ListDocGenTemplatesRouteV1DocGenTemplatesIsDefaultGet
         * @summary 사용자용 | 관리자 측에서 기본값으로 정해진 문서생성용 템플릿 각 세부 테스크 목록
         * @request GET:/v1/doc-gen/templates/is_default
         */
        listDocGenTemplatesRouteV1DocGenTemplatesIsDefaultGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateListResponseType, any>({
                path: `/v1/doc-gen/templates/is_default`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name ListDocGenTemplatesAllRouteV1DocGenTemplatesAllGet
         * @summary 관리자용 | 문서생성용 템플릿 전체 목록 출력 (상세+변수포함)
         * @request GET:/v1/doc-gen/templates/all
         */
        listDocGenTemplatesAllRouteV1DocGenTemplatesAllGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateListResponseType, any>({
                path: `/v1/doc-gen/templates/all`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name GetDocGenTemplateRouteV1DocGenTemplateTemplateIdGet
         * @summary 문서생성성 템플릿 단건 출력(상세+변수)
         * @request GET:/v1/doc-gen/template/{template_id}
         */
        getDocGenTemplateRouteV1DocGenTemplateTemplateIdGet: (templateId: number, params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateContentResponseOutputType, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template/${templateId}`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name UpdateDocGenPromptV1DocGenTemplateTemplateIdPut
         * @summary 관리자용 | 문서생성용 프롬프트 템플릿 수정
         * @request PUT:/v1/doc-gen/template/{template_id}
         */
        updateDocGenPromptV1DocGenTemplateTemplateIdPut: (templateId: number, data: TemplateContentResponseInputType, params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateContentResponseOutputType, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template/${templateId}`,
                method: 'PUT',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name DeleteDocGenPromptV1DocGenTemplateTemplateIdDelete
         * @summary 관리자용 | 문서생성용 프롬프트 템플릿 삭제
         * @request DELETE:/v1/doc-gen/template/{template_id}
         */
        deleteDocGenPromptV1DocGenTemplateTemplateIdDelete: (templateId: number, params: RequestParams = {}) =>
            this.request<void, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template/${templateId}`,
                method: 'DELETE',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name CreateDocGenPromptV1DocGenTemplatePost
         * @summary 관리자용 | 문서생성용 프롬프트 템플릿 만들기
         * @request POST:/v1/doc-gen/template
         */
        createDocGenPromptV1DocGenTemplatePost: (data: TemplatePayloadType, params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateContentResponseOutputType, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name CreateDocGenPromptVariableV1DocGenTemplateTemplateIdVariablePost
         * @summary 관리자용 | 문서생성용 프롬프트 템플릿 레이블 추가
         * @request POST:/v1/doc-gen/template/{template_id}/variable
         */
        createDocGenPromptVariableV1DocGenTemplateTemplateIdVariablePost: (templateId: number, data: VariableItemRequestType, params: RequestParams = {}) =>
            this.request<VariableItemOutputType, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template/${templateId}/variable`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name DeleteDocGenPromptVariableV1DocGenTemplateTemplateIdVariableDelete
         * @summary 관리자용 | 문서생성용 프롬프트 템플릿 레이블 삭제
         * @request DELETE:/v1/doc-gen/template/{template_id}/variable
         */
        deleteDocGenPromptVariableV1DocGenTemplateTemplateIdVariableDelete: (
            templateId: number,
            query: {
                /**
                 * Variable Id
                 * 레이블 id
                 */
                variable_id: number;
            },
            params: RequestParams = {}
        ) =>
            this.request<void, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template/${templateId}/variable`,
                method: 'DELETE',
                query: query,
                ...params,
            }),

        /**
         * No description
         *
         * @tags QA
         * @name ListQaTemplatesAllRouteV1QaTemplatesAllGet
         * @summary 관리자용 | QA 템플릿 전체 목록(상세+변수+score 포함)
         * @request GET:/v1/qa/templates/all
         */
        listQaTemplatesAllRouteV1QaTemplatesAllGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsQaTemplatesTemplateListResponseType, any>({
                path: `/v1/qa/templates/all`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags QA
         * @name CreateQaSystemPromptV1QaTemplatePost
         * @summary 관리자용 | QA 시스템 프롬프트 생성
         * @request POST:/v1/qa/template
         */
        createQaSystemPromptV1QaTemplatePost: (data: RoutersCommonsQaTemplatesCreateTemplateRequestType, params: RequestParams = {}) =>
            this.request<RoutersCommonsQaTemplatesTemplateContentResponseType, HTTPValidationErrorType>({
                path: `/v1/qa/template`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags QA
         * @name UpdateQaTemplateRouteV1QaTemplateTemplateIdPut
         * @summary 관리자용 | QA 템플릿 수정
         * @request PUT:/v1/qa/template/{template_id}
         */
        updateQaTemplateRouteV1QaTemplateTemplateIdPut: (
            templateId: number,
            data: RoutersCommonsQaTemplatesCreateTemplateRequestType,
            params: RequestParams = {}
        ) =>
            this.request<RoutersCommonsQaTemplatesTemplateContentResponseType, HTTPValidationErrorType>({
                path: `/v1/qa/template/${templateId}`,
                method: 'PUT',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags QA
         * @name DeleteQaTemplateRouteV1QaTemplateTemplateIdDelete
         * @summary 관리자용 | QA 템플릿 삭제
         * @request DELETE:/v1/qa/template/{template_id}
         */
        deleteQaTemplateRouteV1QaTemplateTemplateIdDelete: (templateId: number, params: RequestParams = {}) =>
            this.request<void, HTTPValidationErrorType>({
                path: `/v1/qa/template/${templateId}`,
                method: 'DELETE',
                ...params,
            }),

        /**
         * @description 관리자 화면의 사용자 테이블 데이터를 조회합니다. ### 기능 - 부서/직급/검색어(q) 필터 - 재직자만 보기(`active_only=True` → `expires_at IS NULL`) - 페이지네이션(page, page_size) 및 정렬(sort) ### 정렬 키 `created_at`, `name`, `username`, `department`, `position`, `security_level`, `expires_at`, `id` - 내림차순: `-created_at` (기본) - 오름차순: `name` ### 비고 - `q`는 `username`/`name`에 부분 일치로 검색합니다. - `expires_at`가 NULL이면 재직, 값이 있으면 퇴사일로 표시하세요.
         *
         * @tags Admin Users
         * @name ApiListUsersV1AdminUsersListGet
         * @summary 사용자 목록 조회
         * @request GET:/v1/admin/users/list
         */
        apiListUsersV1AdminUsersListGet: (
            query?: {
                /**
                 * Department
                 * 부서명 정확일치 필터
                 */
                department?: string | null;
                /**
                 * Position
                 * 직급 정확일치 필터
                 */
                position?: string | null;
                /**
                 * Q
                 * 아이디(username) 또는 이름(name) 부분 검색
                 */
                q?: string | null;
                /**
                 * Active Only
                 * 재직자만 보기(True면 퇴사자 제외)
                 * @default false
                 */
                active_only?: boolean;
                /**
                 * Page
                 * 페이지(1부터)
                 * @min 1
                 * @default 1
                 */
                page?: number;
                /**
                 * Page Size
                 * 페이지 크기(1~200)
                 * @min 1
                 * @max 200
                 * @default 20
                 */
                page_size?: number;
                /**
                 * Sort
                 * 예: -created_at, name, security_level
                 * @default "-created_at"
                 */
                sort?: string;
            },
            params: RequestParams = {}
        ) =>
            this.request<ListResponseType, HTTPValidationErrorType>({
                path: `/v1/admin/users/list`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * @description - `expires_at`가 NULL이면 재직, 값이 있으면 퇴사 처리된 사용자입니다.
         *
         * @tags Admin Users
         * @name ApiGetUserV1AdminUsersUserIdGet
         * @summary 사용자 단건 조회
         * @request GET:/v1/admin/users/{user_id}
         */
        apiGetUserV1AdminUsersUserIdGet: (userId: number, params: RequestParams = {}) =>
            this.request<UserOutType, void | HTTPValidationErrorType>({
                path: `/v1/admin/users/${userId}`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin Users
         * @name ApiUpdateUserV1AdminUsersUserIdPatch
         * @summary Api Update User
         * @request PATCH:/v1/admin/users/{user_id}
         */
        apiUpdateUserV1AdminUsersUserIdPatch: (userId: number, data: UserUpdateInType, params: RequestParams = {}) =>
            this.request<UserOutType, HTTPValidationErrorType>({
                path: `/v1/admin/users/${userId}`,
                method: 'PATCH',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description 실제 삭제 대신 퇴사일(`expires_at`)을 기록합니다. 서비스 레이어에서 `suspended=1` 자동 처리. - `retired_at` 미지정 시 서버 현재시각(KST)
         *
         * @tags Admin Users
         * @name ApiSoftDeleteUserV1AdminUsersUserIdDelete
         * @summary 사용자 퇴사 처리(소프트 삭제)
         * @request DELETE:/v1/admin/users/{user_id}
         */
        apiSoftDeleteUserV1AdminUsersUserIdDelete: (
            userId: number,
            query?: {
                /**
                 * Retired At
                 * 퇴사일(미지정 시 서버 현재시각)
                 */
                retired_at?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<UserOutType, void | HTTPValidationErrorType>({
                path: `/v1/admin/users/${userId}`,
                method: 'DELETE',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * @description 신규 사용자를 생성합니다. - `username`은 유니크 - `password`가 짧은 평문(길이<50)이면 서비스에서 **SHA-256 해시** 저장 - 기본 상태: 재직(`expires_at` = NULL, `suspended` = 0)
         *
         * @tags Admin Users
         * @name ApiCreateUserV1AdminUsersPost
         * @summary 사용자 생성
         * @request POST:/v1/admin/users
         */
        apiCreateUserV1AdminUsersPost: (data: UserCreateInType, params: RequestParams = {}) =>
            this.request<void, void | HTTPValidationErrorType>({
                path: `/v1/admin/users`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                ...params,
            }),

        /**
         * @description 여러 사용자에 대해 `department`, `position`, `role`, `security_level`을 일괄 업데이트.
         *
         * @tags Admin Users
         * @name ApiBulkUpdateV1AdminUsersBulkUpdatePost
         * @summary 사용자 일괄 변경
         * @request POST:/v1/admin/users/bulk/update
         */
        apiBulkUpdateV1AdminUsersBulkUpdatePost: (data: BulkUpdateInType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/users/bulk/update`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description `expires_at`를 NULL로, `suspended=0`으로 되돌립니다.
         *
         * @tags Admin Users
         * @name ApiRestoreUserV1AdminUsersUserIdRestorePost
         * @summary 사용자 복구
         * @request POST:/v1/admin/users/{user_id}/restore
         */
        apiRestoreUserV1AdminUsersUserIdRestorePost: (userId: number, params: RequestParams = {}) =>
            this.request<UserOutType, void | HTTPValidationErrorType>({
                path: `/v1/admin/users/${userId}/restore`,
                method: 'POST',
                format: 'json',
                ...params,
            }),

        /**
         * @description 여러 사용자를 한 번에 퇴사 처리합니다. `retired_at` 미지정 시 서버 현재시각(KST).
         *
         * @tags Admin Users
         * @name ApiBulkDeleteV1AdminUsersBulkDeletePost
         * @summary 사용자 일괄 퇴사 처리(소프트 삭제)
         * @request POST:/v1/admin/users/bulk/delete
         */
        apiBulkDeleteV1AdminUsersBulkDeletePost: (data: BulkDeleteInType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/users/bulk/delete`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * @description ValueError 테스트 - 일반 예외
         *
         * @tags test_error
         * @name TestValueErrorV1TestErrorValueGet
         * @summary Test Value Error
         * @request GET:/v1/test/error/value
         */
        testValueErrorV1TestErrorValueGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/test/error/value`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * @description NotFoundError 테스트 - 커스텀 예외
         *
         * @tags test_error
         * @name TestNotFoundV1TestErrorNotfoundGet
         * @summary Test Not Found
         * @request GET:/v1/test/error/notfound
         */
        testNotFoundV1TestErrorNotfoundGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/test/error/notfound`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * @description BadRequestError 테스트 - 커스텀 예외
         *
         * @tags test_error
         * @name TestBadRequestV1TestErrorBadrequestGet
         * @summary Test Bad Request
         * @request GET:/v1/test/error/badrequest
         */
        testBadRequestV1TestErrorBadrequestGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/test/error/badrequest`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * @description InternalServerError 테스트 - 커스텀 예외
         *
         * @tags test_error
         * @name TestInternalErrorV1TestErrorInternalGet
         * @summary Test Internal Error
         * @request GET:/v1/test/error/internal
         */
        testInternalErrorV1TestErrorInternalGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/test/error/internal`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * @description ZeroDivisionError 테스트 - 일반 예외
         *
         * @tags test_error
         * @name TestZeroDivisionV1TestErrorZerodivisionGet
         * @summary Test Zero Division
         * @request GET:/v1/test/error/zerodivision
         */
        testZeroDivisionV1TestErrorZerodivisionGet: (params: RequestParams = {}) =>
            this.request<any, any>({
                path: `/v1/test/error/zerodivision`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * @description 동적 에러 테스트
         *
         * @tags test_error
         * @name TestCustomErrorV1TestErrorCustomGet
         * @summary Test Custom Error
         * @request GET:/v1/test/error/custom
         */
        testCustomErrorV1TestErrorCustomGet: (
            query?: {
                /**
                 * Error Type
                 * value|notfound|badrequest|internal|zero
                 * @default "value"
                 */
                error_type?: string;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/test/error/custom`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),
    };
    mockCompany = {
        /**
         * @description 가짜 회사 로그인 페이지
         *
         * @tags TEST
         * @name ShowCompanyLoginMockCompanyLoginGet
         * @summary Show Company Login
         * @request GET:/mock-company/login
         */
        showCompanyLoginMockCompanyLoginGet: (params: RequestParams = {}) =>
            this.request<string, any>({
                path: `/mock-company/login`,
                method: 'GET',
                ...params,
            }),

        /**
         * @description 가짜 회사 로그인 처리
         *
         * @tags TEST
         * @name CompanyLoginMockCompanyLoginPost
         * @summary Company Login
         * @request POST:/mock-company/login
         */
        companyLoginMockCompanyLoginPost: (data: BodyCompanyLoginMockCompanyLoginPostType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/mock-company/login`,
                method: 'POST',
                body: data,
                type: ContentType.UrlEncoded,
                format: 'json',
                ...params,
            }),
    };
}
