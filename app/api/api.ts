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

/** ActivePromptBody */
export interface ActivePromptBodyType {
    /**
     * Category
     * doc_gen | summary | qna
     */
    category: string;
    /**
     * Subtask
     * doc_gen 전용 서브테스크
     */
    subtask?: string | null;
    /**
     * Promptid
     * 선택할 프롬프트 ID
     */
    promptId: number;
}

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

/** Body_upload_endpoint_v1_document_upload_post */
export interface BodyUploadEndpointV1DocumentUploadPostType {
    /** Files */
    files: File[];
    /** Addtoworkspaces */
    addToWorkspaces?: string | null;
}

/** Body_upload_raw_file_v1_admin_vector_upload_file_post */
export interface BodyUploadRawFileV1AdminVectorUploadFilePostType {
    /** Files */
    files: File[];
}

/** CompanyUserInfo */
export interface CompanyUserInfoType {
    /** Username */
    username: string;
    /** Password */
    password: string;
}

/** CreatePromptBody */
export interface CreatePromptBodyType {
    /** Title */
    title: string;
    /** Prompt */
    prompt: string;
    /** Userprompt */
    userPrompt?: string | null;
    /**
     * Variables
     * @default []
     */
    variables?: PromptVariableType[];
}

/** DefaultModelBody */
export interface DefaultModelBodyType {
    /** Category */
    category: string;
    /** Subcategory */
    subcategory?: string | null;
    /** Modelname */
    modelName: string;
}

/**
 * DeleteFilesBody
 * @example {"filesToDelete":["81._부정청탁및금품등수수의신고사무처리에관한내규_20191128.pdf"],"taskType":"qna"}
 */
export interface DeleteFilesBodyType {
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

/** DocGenRequest */
export interface DocGenRequestType {
    /** Systemprompt */
    systemPrompt?: string | null;
    /** Userprompt */
    userPrompt?: string | null;
    /** Templateid */
    templateId: number;
    /** Variables */
    variables?: Record<string, string>;
    /** Attachments */
    attachments?: AttachmentType[];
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

/** FineTuneRequest */
export interface FineTuneRequestType {
    /**
     * Category
     * qa | doc_gen | summary
     */
    category: string;
    /**
     * Subcategory
     * 세부 테스크. 현재 주로 doc_gen에서 사용
     */
    subcategory?: string | null;
    /** Basemodelname */
    baseModelName: string;
    /** Savemodelname */
    saveModelName: string;
    /** Systemprompt */
    systemPrompt: string;
    /**
     * Batchsize
     * @default 4
     */
    batchSize?: number;
    /**
     * Epochs
     * @default 3
     */
    epochs?: number;
    /**
     * Learningrate
     * @default 0.0002
     */
    learningRate?: number;
    /**
     * Overfittingprevention
     * @default true
     */
    overfittingPrevention?: boolean;
    /** Trainsetfile */
    trainSetFile: string;
    /**
     * Gradientaccumulationsteps
     * @default 8
     */
    gradientAccumulationSteps?: number;
    /**
     * Quantizationbits
     * QLORA 전용: 양자화 비트 (4 또는 8)
     */
    quantizationBits?: number | null;
    /**
     * Tuningtype
     * 파인튜닝 방식: LORA | QLORA | FULL
     * @default "QLORA"
     */
    tuningType?: string | null;
}

/** HTTPValidationError */
export interface HTTPValidationErrorType {
    /** Detail */
    detail?: ValidationErrorType[];
}

/** InferBody */
export interface InferBodyType {
    /**
     * Modelname
     * Model folder name under STORAGE_ROOT or repo id
     */
    modelName: string;
    /** Context */
    context: string;
    /** Question */
    question: string;
    /**
     * Max Tokens
     * @default 512
     */
    max_tokens?: number;
    /**
     * Temperature
     * @default 0.7
     */
    temperature?: number;
}

/** ModelLoadBody */
export interface ModelLoadBodyType {
    /**
     * Modelname
     * 로드/언로드할 모델 이름
     */
    modelName: string;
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

/** PromptVariable */
export interface PromptVariableType {
    /** Key */
    key: string;
    /** Value */
    value?: string | null;
    /**
     * Type
     * string | date-time | integer | float | bool
     */
    type: string;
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
    /** Templateid */
    templateId?: number | null;
    /** Templatevariables */
    templateVariables?: Record<string, string>;
    /** Templatetext */
    templateText?: string | null;
    /** Systemprompt */
    systemPrompt?: string | null;
}

/** SummaryRequest */
export interface SummaryRequestType {
    /** Systemprompt */
    systemPrompt?: string | null;
    /** Userprompt */
    userPrompt: string;
    /** Attachments */
    attachments?: AttachmentType[];
}

/** TempCleanupBody */
export interface TempCleanupBodyType {
    /** Workspaceslug */
    workspaceSlug?: string;
    /** Docids */
    docIds: string[] | null;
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
export interface VariableItemType {
    /** Type */
    type: string;
    /** Key */
    key: string;
    /** Value */
    value?: string | null;
    /** Description */
    description: string;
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
    /** Temperature */
    temperature?: number | null;
    /** Updatedat */
    updatedAt: string;
    /** Chathistory */
    chatHistory: number;
    /**
     * Systemprompt
     * @default ""
     */
    systemPrompt?: string | null;
    /**
     * Documents
     * @default []
     */
    documents?: any[];
    /**
     * Threads
     * @default []
     */
    threads?: any[];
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

/** WorkspaceUpdateBody */
export interface WorkspaceUpdateBodyType {
    /** Name */
    name?: string | null;
    /** Temperature */
    temperature?: number | null;
    /** Chathistory */
    chatHistory?: number | null;
    /**
     * Systemprompt
     * @default ""
     */
    systemPrompt?: string | null;
}

/** WorkspaceUpdateResponse */
export interface WorkspaceUpdateResponseType {
    workspace: WorkspaceDetailResponseType;
    /**
     * Message
     * @default ""
     */
    message?: string | null;
}

/** TemplateContentResponse */
export interface RoutersCommonsDocGenTemplatesTemplateContentResponseType {
    /** Id */
    id: number;
    /** Name */
    name: string;
    /** System Prompt */
    system_prompt: string;
    /** User Prompt */
    user_prompt?: string | null;
    /** Variables */
    variables: VariableItemType[];
}

/** TemplateListItem */
export interface RoutersCommonsDocGenTemplatesTemplateListItemType {
    /** Id */
    id: number;
    /** Name */
    name: string;
    /** System Prompt */
    system_prompt: string;
    /** User Prompt */
    user_prompt?: string | null;
    /** Variables */
    variables: VariableItemType[];
}

/** TemplateListResponse */
export interface RoutersCommonsDocGenTemplatesTemplateListResponseType {
    /** Templates */
    templates: RoutersCommonsDocGenTemplatesTemplateListItemType[];
}

/** TemplateContentResponse */
export interface RoutersCommonsSummaryTemplatesTemplateContentResponseType {
    /** Id */
    id: number;
    /** Name */
    name: string;
    /** System Prompt */
    system_prompt: string;
}

/** TemplateListItem */
export interface RoutersCommonsSummaryTemplatesTemplateListItemType {
    /** Id */
    id: number;
    /** Name */
    name: string;
    /** System Prompt */
    system_prompt: string;
}

/** TemplateListResponse */
export interface RoutersCommonsSummaryTemplatesTemplateListResponseType {
    /** Templates */
    templates: RoutersCommonsSummaryTemplatesTemplateListItemType[];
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

    public request = async <T = any, _E = any>({
        secure,
        path,
        type,
        query,
        format,
        body,
        ...params
    }: FullRequestParams): Promise<AxiosResponse<T>> => {
        const secureParams =
            ((typeof secure === 'boolean' ? secure : this.secure) &&
                this.securityWorker &&
                (await this.securityWorker(this.securityData))) ||
            {};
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
         * @tags workspace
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
         * @tags document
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
         * @tags document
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
         * @tags workspace
         * @name CreateNewWorkspaceV1WorkspaceNewPost
         * @summary 새로운 워크스페이스 생성
         * @request POST:/v1/workspace/new
         */
        createNewWorkspaceV1WorkspaceNewPost: (
            query: {
                /**
                 * Category
                 * qa | doc_gen | summary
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
         * @tags workspace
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
         * @tags workspace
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
         * @tags workspace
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
         * @tags workspace_chat
         * @name StreamChatEndpointV1WorkspaceSlugStreamChatPost
         * @summary 워크스페이스에서 스트리밍 채팅 실행
         * @request POST:/v1/workspace/{slug}/stream-chat
         */
        streamChatEndpointV1WorkspaceSlugStreamChatPost: (
            slug: string,
            query: {
                /**
                 * Category
                 * doc_gen | summary
                 */
                category: string;
            },
            data: StreamChatRequestType,
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/stream-chat`,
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
         * @tags workspace_chat
         * @name StreamChatQaEndpointV1WorkspaceSlugThreadThreadSlugStreamChatPost
         * @summary QnA 스트리밍 채팅 실행
         * @request POST:/v1/workspace/{slug}/thread/{thread_slug}/stream-chat
         */
        streamChatQaEndpointV1WorkspaceSlugThreadThreadSlugStreamChatPost: (
            slug: string,
            threadSlug: string,
            query: {
                /**
                 * Category
                 * only qa
                 */
                category: string;
            },
            data: StreamChatRequestType,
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
         * @tags workspace_chat
         * @name SummaryEndpointV1WorkspaceSlugSummaryPost
         * @summary 문서 요약 실행
         * @request POST:/v1/workspace/{slug}/summary
         */
        summaryEndpointV1WorkspaceSlugSummaryPost: (slug: string, data: SummaryRequestType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/summary`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags workspace_chat
         * @name DocGenEndpointV1WorkspaceSlugDocGenPost
         * @summary 문서 생성 실행
         * @request POST:/v1/workspace/{slug}/doc-gen
         */
        docGenEndpointV1WorkspaceSlugDocGenPost: (slug: string, data: DocGenRequestType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/doc-gen`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags workspace_chat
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
         * @tags workspace_chat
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
         * No description
         *
         * @tags Workspace Thread
         * @name GetWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet
         * @summary 워크스페이스에서 쓰레드채팅 히스토리 조회
         * @request GET:/v1/workspace/{slug}/thread/{thread_slug}/chats
         */
        getWorkspaceThreadChatsV1WorkspaceSlugThreadThreadSlugChatsGet: (slug: string, threadSlug: string, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/workspace/${slug}/thread/${threadSlug}/chats`,
                method: 'GET',
                format: 'json',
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
         * @name SetSecurityLevelsOneV1AdminVectorSecurityLevelsTaskTypePost
         * @summary 작업유형별 보안레벨 규칙 '개별' 저장(doc_gen/summary/qna 중 하나)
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
         * @name RagExtractEndpointV1AdminVectorExtractPost
         * @summary 3. row_data의 PDF를 텍스트로 추출 + 작업유형별 보안레벨 산정(meta 반영)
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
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
         * @tags Admin Document
         * @name DeleteVectorFilesPostV1AdminVectorDeletePost
         * @summary [POST] 파일 이름 목록(doc_id 스템) 기반 삭제. taskType 지정 시 해당 작업유형만 삭제
         * @request POST:/v1/admin/vector/delete
         */
        deleteVectorFilesPostV1AdminVectorDeletePost: (data: DeleteFilesBodyType, params: RequestParams = {}) =>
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
         * @tags Admin Document
         * @name DeleteVectorFilesV1AdminVectorDeleteDelete
         * @summary 파일 이름 목록(doc_id 스템) 기반 삭제. taskType 지정 시 해당 작업유형만 삭제
         * @request DELETE:/v1/admin/vector/delete
         */
        deleteVectorFilesV1AdminVectorDeleteDelete: (data: DeleteFilesBodyType, params: RequestParams = {}) =>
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
         * @tags Admin Document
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
         * @description body.category만 사용 (하위호환 없음)
         *
         * @tags Admin LLM - FineTuning
         * @name LaunchFineTuningV1AdminLlmFineTuningPost
         * @summary 파인튜닝 설정 및 실행
         * @request POST:/v1/admin/llm/fine-tuning
         */
        launchFineTuningV1AdminLlmFineTuningPost: (data: FineTuneRequestType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/fine-tuning`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM - FineTuning
         * @name StreamFineTuningV1AdminLlmFineTuningStreamGet
         * @summary 파인튜닝 진행 상황 SSE
         * @request GET:/v1/admin/llm/fine-tuning/stream
         */
        streamFineTuningV1AdminLlmFineTuningStreamGet: (
            query: {
                /** Jobid */
                jobId: string;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/fine-tuning/stream`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name InferRouteV1AdminLlmInferPost
         * @summary 로컬 모델로 단발 추론 실행(테스트용)
         * @request POST:/v1/admin/llm/infer
         */
        inferRouteV1AdminLlmInferPost: (data: InferBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/infer`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name ModelListV1AdminLlmSettingsModelListGet
         * @summary 모델 목록과 로드/활성 상태 조회 (카테고리별 또는 base 전용)
         * @request GET:/v1/admin/llm/settings/model-list
         */
        modelListV1AdminLlmSettingsModelListGet: (
            query: {
                /**
                 * Category
                 * base | qa | doc_gen | summary | all (또는 'doc_gen:report' 형식 지원)
                 */
                category: string;
                /**
                 * Subcategory
                 * 서브카테고리. 지정 시 category와 결합하여 'cat:subcat'으로 전달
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
         * @tags Admin LLM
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
         * @tags Admin LLM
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
         * @tags Admin LLM
         * @name CompareModelsListV1AdminLlmCompareModelsGet
         * @summary 최근 평가 결과 기준 모델 비교 목록
         * @request GET:/v1/admin/llm/compare-models
         */
        compareModelsListV1AdminLlmCompareModelsGet: (
            query: {
                /**
                 * Category
                 * qa | doc_gen | summary
                 */
                category: string;
                /**
                 * Subcategory
                 * 세부 테스크 (doc_gen 확장 포함)
                 */
                subcategory?: string | null;
                /** Modelid */
                modelId?: number | null;
                /** Promptid */
                promptId?: number | null;
                /**
                 * Prompt
                 * 치환 완료된 프롬프트 원문(옵션)
                 */
                prompt?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/compare-models`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name GetPromptsV1AdminLlmPromptsGet
         * @summary 카테고리/서브테스크별 프롬프트 목록 조회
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
         * No description
         *
         * @tags Admin LLM
         * @name CreatePromptRouteV1AdminLlmPromptsPost
         * @summary 프롬프트 생성(카테고리/서브테스크별)
         * @request POST:/v1/admin/llm/prompts
         */
        createPromptRouteV1AdminLlmPromptsPost: (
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
            data: CreatePromptBodyType,
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompts`,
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
         * @tags Admin LLM
         * @name GetPromptRouteV1AdminLlmPromptPromptIdGet
         * @summary 프롬프트 상세 조회
         * @request GET:/v1/admin/llm/prompt/{prompt_id}
         */
        getPromptRouteV1AdminLlmPromptPromptIdGet: (promptId: number, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompt/${promptId}`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name UpdatePromptRouteV1AdminLlmPromptPromptIdPut
         * @summary 프롬프트 수정
         * @request PUT:/v1/admin/llm/prompt/{prompt_id}
         */
        updatePromptRouteV1AdminLlmPromptPromptIdPut: (promptId: number, data: UpdatePromptBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompt/${promptId}`,
                method: 'PUT',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name DeletePromptRouteV1AdminLlmPromptPromptIdDelete
         * @summary 프롬프트 삭제
         * @request DELETE:/v1/admin/llm/prompt/{prompt_id}
         */
        deletePromptRouteV1AdminLlmPromptPromptIdDelete: (promptId: number, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompt/${promptId}`,
                method: 'DELETE',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name TestPromptRouteV1AdminLlmPromptPromptIdPost
         * @summary 프롬프트 테스트 실행(치환/추론/평가 로그 적재)
         * @request POST:/v1/admin/llm/prompt/{prompt_id}
         */
        testPromptRouteV1AdminLlmPromptPromptIdPost: (promptId: number, data: Record<string, any> | null, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompt/${promptId}`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name GetActivePromptRouteV1AdminLlmPromptActiveGet
         * @summary 현재 선택된(활성) 프롬프트 조회
         * @request GET:/v1/admin/llm/prompt/active
         */
        getActivePromptRouteV1AdminLlmPromptActiveGet: (
            query: {
                /**
                 * Category
                 * doc_gen | summary | qa
                 */
                category: string;
                /**
                 * Subtask
                 * doc_gen 전용
                 */
                subtask?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompt/active`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name SetActivePromptRouteV1AdminLlmPromptActivePost
         * @summary 프롬프트 선택(활성화) 저장
         * @request POST:/v1/admin/llm/prompt/active
         */
        setActivePromptRouteV1AdminLlmPromptActivePost: (data: ActivePromptBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/prompt/active`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name GetDefaultModelRouteV1AdminLlmSettingsDefaultModelGet
         * @summary (카테고리/서브테스크) 기본 모델 조회
         * @request GET:/v1/admin/llm/settings/default-model
         */
        getDefaultModelRouteV1AdminLlmSettingsDefaultModelGet: (
            query: {
                /**
                 * Category
                 * qa | qna | doc_gen | summary
                 */
                category: string;
                /**
                 * Subcategory
                 * doc_gen 서브테스크
                 */
                subcategory?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/default-model`,
                method: 'GET',
                query: query,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name SetDefaultModelRouteV1AdminLlmSettingsDefaultModelPost
         * @summary (카테고리/서브테스크) 기본 모델 지정(단일 보장)
         * @request POST:/v1/admin/llm/settings/default-model
         */
        setDefaultModelRouteV1AdminLlmSettingsDefaultModelPost: (data: DefaultModelBodyType, params: RequestParams = {}) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/default-model`,
                method: 'POST',
                body: data,
                type: ContentType.Json,
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags Admin LLM
         * @name SelectModelRouteV1AdminLlmSettingsSelectModelGet
         * @summary 과업별 실제 사용할 모델 선택(기본→활성→베이스)
         * @request GET:/v1/admin/llm/settings/select-model
         */
        selectModelRouteV1AdminLlmSettingsSelectModelGet: (
            query: {
                /**
                 * Category
                 * qa | qna | doc_gen | summary
                 */
                category: string;
                /**
                 * Subcategory
                 * doc_gen 서브테스크
                 */
                subcategory?: string | null;
            },
            params: RequestParams = {}
        ) =>
            this.request<any, HTTPValidationErrorType>({
                path: `/v1/admin/llm/settings/select-model`,
                method: 'GET',
                query: query,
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
         * @name ListSummaryTemplatesRouteV1SummaryTemplatesGet
         * @summary 요약용 템플릿 전체 목록(상세 포함)
         * @request GET:/v1/summary/templates
         */
        listSummaryTemplatesRouteV1SummaryTemplatesGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsSummaryTemplatesTemplateListResponseType, any>({
                path: `/v1/summary/templates`,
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
         * @tags doc_gen
         * @name ListDocGenTemplatesRouteV1DocGenTemplatesGet
         * @summary 문서생성용 템플릿 전체 목록(상세+변수 포함)
         * @request GET:/v1/doc-gen/templates
         */
        listDocGenTemplatesRouteV1DocGenTemplatesGet: (params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateListResponseType, any>({
                path: `/v1/doc-gen/templates`,
                method: 'GET',
                format: 'json',
                ...params,
            }),

        /**
         * No description
         *
         * @tags doc_gen
         * @name GetDocGenTemplateRouteV1DocGenTemplateTemplateIdGet
         * @summary 문서생성 템플릿 단건(상세+변수)
         * @request GET:/v1/doc-gen/template/{template_id}
         */
        getDocGenTemplateRouteV1DocGenTemplateTemplateIdGet: (templateId: number, params: RequestParams = {}) =>
            this.request<RoutersCommonsDocGenTemplatesTemplateContentResponseType, HTTPValidationErrorType>({
                path: `/v1/doc-gen/template/${templateId}`,
                method: 'GET',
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
