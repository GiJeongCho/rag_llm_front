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
  /**
   * Variables
   * @default []
   */
  variables?: PromptVariableType[];
}

/** DeleteFilesBody */
export interface DeleteFilesBodyType {
  /**
   * Filestodelete
   * 삭제할 파일 이름 배열
   */
  filesToDelete: string[];
}

/** DownloadModelBody */
export interface DownloadModelBodyType {
  /**
   * Repo
   * HuggingFace repo id, e.g. Qwen/Qwen2.5-7B-Instruct-1M
   */
  repo: string;
  /**
   * Name
   * Local folder name to store under STORAGE_ROOT
   */
  name: string;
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
}

/** FineTuneRequest */
export interface FineTuneRequestType {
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

/** InsertBaseModelBody */
export interface InsertBaseModelBodyType {
  /**
   * Name
   * 베이스 모델 표시 이름 (llm_models에 category='all'로 단일 저장)
   */
  name: string;
  /**
   * Model Path
   * (옵션) 모델 로컬 경로. 미지정 시 STORAGE_ROOT/name 가정
   */
  model_path?: string | null;
  /**
   * Provider
   * 모델 제공자: huggingface | openai 등
   * @default "huggingface"
   */
  provider?: string;
  /**
   * Tags
   * 등록 카테고리: all | qa | doc_gen | summary
   */
  tags?: string[] | null;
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

/** SecurityLevelsBody */
export interface SecurityLevelsBodyType {
  /**
   * Maxlevel
   * 최대 보안 레벨
   * @min 1
   * @example 3
   */
  maxLevel: number;
  /**
   * Levels
   * 각 레벨의 키워드 설정. 키는 '2','3' 또는 'level_2','level_3' 형식. level 1 은 설정 불가
   * @example {"2":"@연구@윤리@연봉","3":"@부정청탁@퇴직금"}
   */
  levels: Record<string, string>;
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
}

/** TopKSettingsBody */
export interface TopKSettingsBodyType {
  /**
   * Topk
   * RAG 반환 문서 수
   * @exclusiveMin 0
   */
  topK: number;
}

/** UpdatePromptBody */
export interface UpdatePromptBodyType {
  /** Title */
  title?: string | null;
  /** Prompt */
  prompt?: string | null;
  /** Variables */
  variables?: PromptVariableType[] | null;
}

/** UploadAllBody */
export interface UploadAllBodyType {
  /**
   * Chunksize
   * 청크 토큰 크기 (기본 512)
   * @example 400
   */
  chunkSize?: number | null;
  /**
   * Overlap
   * 청크 간 오버랩 토큰 수 (기본 64)
   * @example 50
   */
  overlap?: number | null;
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

/** VectorSettingsBody */
export interface VectorSettingsBodyType {
  /**
   * Embeddingmodel
   * 임베딩 모델 키
   */
  embeddingModel?: string | null;
  /**
   * Searchtype
   * 검색 타입
   */
  searchType?: string | null;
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
  /** Systemprompt */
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
  /** Systemprompt */
  systemPrompt?: string | null;
}

/** WorkspaceUpdateResponse */
export interface WorkspaceUpdateResponseType {
  workspace: WorkspaceDetailResponseType;
  /** Message */
  message?: string | null;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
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

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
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
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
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
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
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
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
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
      method: "GET",
      format: "json",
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
        method: "GET",
        format: "json",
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
      params: RequestParams = {},
    ) =>
      this.request<NewWorkspaceResponseType, HTTPValidationErrorType>({
        path: `/v1/workspace/new`,
        method: "POST",
        query: query,
        body: data,
        type: ContentType.Json,
        format: "json",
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
    getWorkspaceBySlugV1WorkspaceSlugGet: (
      slug: string,
      params: RequestParams = {},
    ) =>
      this.request<WorkspaceDetailResponseType, HTTPValidationErrorType>({
        path: `/v1/workspace/${slug}`,
        method: "GET",
        format: "json",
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
    deleteWorkspaceV1WorkspaceSlugDelete: (
      slug: string,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/workspace/${slug}`,
        method: "DELETE",
        format: "json",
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
    updateWorkspaceV1WorkspaceSlugUpdatePost: (
      slug: string,
      data: WorkspaceUpdateBodyType,
      params: RequestParams = {},
    ) =>
      this.request<WorkspaceUpdateResponseType, HTTPValidationErrorType>({
        path: `/v1/workspace/${slug}/update`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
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
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/workspace/${slug}/stream-chat`,
        method: "POST",
        query: query,
        body: data,
        type: ContentType.Json,
        format: "json",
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
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/workspace/${slug}/thread/${threadSlug}/stream-chat`,
        method: "POST",
        query: query,
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name ReadVectorSettingsV1AdminVectorSettingsGet
     * @summary 현재 벡터 설정(임베딩 모델/검색 타입) 조회
     * @request GET:/v1/admin/vector/settings
     */
    readVectorSettingsV1AdminVectorSettingsGet: (params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/v1/admin/vector/settings`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name UpdateVectorSettingsV1AdminVectorSettingsPut
     * @summary 벡터 설정(임베딩 모델/검색 타입) 변경. 임베딩 모델, 검색 방식 등 벡터 DB와 관련된 주요 설정을 업데이트합니다. 설정 변경 시 DB 리셋이 필요할 수 있습니다.
     * @request PUT:/v1/admin/vector/settings
     */
    updateVectorSettingsV1AdminVectorSettingsPut: (
      data: VectorSettingsBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/settings`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name RagExtractEndpointV1AdminVectorExtractPost
     * @summary row_data의 PDF를 텍스트로 추출하고 보안 레벨 규칙을 적용하여 local_data/securityLevelN 구조로 복사합니다.
     * @request POST:/v1/admin/vector/extract
     */
    ragExtractEndpointV1AdminVectorExtractPost: (params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/v1/admin/vector/extract`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name GetSecurityLevelsV1AdminVectorSecurityLevelsGet
     * @summary 보안 레벨 규칙 조회 (maxLevel 및 각 레벨의 키워드 목록)
     * @request GET:/v1/admin/vector/security-levels
     */
    getSecurityLevelsV1AdminVectorSecurityLevelsGet: (
      params: RequestParams = {},
    ) =>
      this.request<any, void>({
        path: `/v1/admin/vector/security-levels`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name SetSecurityLevelsV1AdminVectorSecurityLevelsPost
     * @summary 보안 레벨 규칙 설정 (maxLevel 및 각 레벨의 '@' 구분 키워드 설정)
     * @request POST:/v1/admin/vector/security-levels
     */
    setSecurityLevelsV1AdminVectorSecurityLevelsPost: (
      data: SecurityLevelsBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/security-levels`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name RagIngestEndpointV1AdminVectorUploadAllPost
     * @summary 추출된 모든 텍스트를 임베딩하여 벡터 DB에 저장 [나중에 extract와 합칠 것]
     * @request POST:/v1/admin/vector/upload-all
     */
    ragIngestEndpointV1AdminVectorUploadAllPost: (
      data: UploadAllBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/upload-all`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name RagSearchEndpointV1AdminVectorExecutePost
     * @summary 사용자 질의를 받아 벡터 검색 및 스니펫 반환(관리자 용)
     * @request POST:/v1/admin/vector/execute
     */
    ragSearchEndpointV1AdminVectorExecutePost: (
      data: ExecuteBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/execute`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name UserRagSearchEndpointV1UserVectorExecutePost
     * @summary 사용자 질의를 받아 벡터 검색 및 스니펫 반환
     * @request POST:/v1/user/vector/execute
     */
    userRagSearchEndpointV1UserVectorExecutePost: (
      data: ExecuteBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/user/vector/execute`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name ListVectorFilesV1AdminVectorFilesGet
     * @summary 벡터 DB에 저장된 파일 목록을 조회. q로 파일명(부분 일치) 검색. 파라미터가 없으면 전체 반환.
     * @request GET:/v1/admin/vector/files
     */
    listVectorFilesV1AdminVectorFilesGet: (
      query?: {
        /**
         * Limit
         * @default 1000
         */
        limit?: number;
        /**
         * Offset
         * @default 0
         */
        offset?: number;
        /** Q */
        q?: string | null;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/files`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name DeleteVectorFilesV1AdminVectorDeleteDelete
     * @summary 파일 이름 목록을 받아 해당하는 파일들을 벡터 DB에서 삭제합니다.
     * @request DELETE:/v1/admin/vector/delete
     */
    deleteVectorFilesV1AdminVectorDeleteDelete: (
      data: DeleteFilesBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/delete`,
        method: "DELETE",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name RagDeleteDbEndpointV1AdminVectorDeleteAllPost
     * @summary Milvus Lite의 모든 컬렉션 삭제 [임베딩 모델 변경 시 필요]
     * @request POST:/v1/admin/vector/delete-all
     */
    ragDeleteDbEndpointV1AdminVectorDeleteAllPost: (
      params: RequestParams = {},
    ) =>
      this.request<any, void>({
        path: `/v1/admin/vector/delete-all`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM - FineTuning
     * @name LaunchFineTuningV1AdminLlmFineTuningPost
     * @summary 파인튜닝 설정 및 실행 (카테고리 필수)
     * @request POST:/v1/admin/llm/fine-tuning
     */
    launchFineTuningV1AdminLlmFineTuningPost: (
      query: {
        /**
         * Category
         * qa | doc_gen | summary
         */
        category: string;
      },
      data: FineTuneRequestType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/fine-tuning`,
        method: "POST",
        query: query,
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM - FineTuning
     * @name ReadFineTuningStatusV1AdminLlmFineTuningGet
     * @summary 지정된 작업 ID의 파인튜닝 진행 상태와 결과를 조회
     * @request GET:/v1/admin/llm/fine-tuning
     */
    readFineTuningStatusV1AdminLlmFineTuningGet: (
      query: {
        /**
         * Category
         * qa | doc_gen | summary
         */
        category: string;
        /** Jobid */
        jobId: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/fine-tuning`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM - FineTuning
     * @name GetTrainDirsV1AdminLlmFineTuningTrainDirsGet
     * @summary 학습 데이터(root: storage/train_data) 하위 폴더 목록 조회
     * @request GET:/v1/admin/llm/fine-tuning/train-dirs
     */
    getTrainDirsV1AdminLlmFineTuningTrainDirsGet: (
      params: RequestParams = {},
    ) =>
      this.request<any, any>({
        path: `/v1/admin/llm/fine-tuning/train-dirs`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM - FineTuning
     * @name ReadFineTuningLogsV1AdminLlmFineTuningLogsGet
     * @summary 파인튜닝 로그 tail 조회
     * @request GET:/v1/admin/llm/fine-tuning/logs
     */
    readFineTuningLogsV1AdminLlmFineTuningLogsGet: (
      query: {
        /** Jobid */
        jobId: string;
        /**
         * Tail
         * @min 1
         * @max 2000
         * @default 200
         */
        tail?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/fine-tuning/logs`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM - FineTuning
     * @name StreamFineTuningV1AdminLlmFineTuningStreamGet
     * @summary 파인튜닝 진행 상황을 SSE로 실시간 구독
     * @request GET:/v1/admin/llm/fine-tuning/stream
     */
    streamFineTuningV1AdminLlmFineTuningStreamGet: (
      query: {
        /** Jobid */
        jobId: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/fine-tuning/stream`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name DownloadModelRouteV1AdminLlmModelDownloadPost
     * @summary HuggingFace 저장소에서 모델 다운로드 (오프라인 환경에서는 미사용)
     * @request POST:/v1/admin/llm/model/download
     */
    downloadModelRouteV1AdminLlmModelDownloadPost: (
      data: DownloadModelBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/model/download`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name InsertBaseModelRouteV1AdminLlmModelInsertBasePost
     * @summary 오프라인 환경용 베이스 모델 메타 등록(qa/doc_gen/summary) | 모든 카테고리 들어가게 해야함 | insert_base_model에서 model_path가 비어 있으면 storage/model/<name>로 자동 설정합니다.
     * @request POST:/v1/admin/llm/model/insert-base
     */
    insertBaseModelRouteV1AdminLlmModelInsertBasePost: (
      data: InsertBaseModelBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/model/insert-base`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name InferRouteV1AdminLlmInferPost
     * @summary 로컬 모델로 단발 추론 실행(테스트용) | 이거 일단 보류
     * @request POST:/v1/admin/llm/infer
     */
    inferRouteV1AdminLlmInferPost: (
      data: InferBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/infer`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name SetSettingsV1AdminLlmSettingsPost
     * @summary RAG에서 반환할 문서 수(topK) 설정 | 일단 보류
     * @request POST:/v1/admin/llm/settings
     */
    setSettingsV1AdminLlmSettingsPost: (
      data: TopKSettingsBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/settings`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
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
         * base | qa | doc_gen | summary
         */
        category: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/settings/model-list`,
        method: "GET",
        query: query,
        format: "json",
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
    modelLoadV1AdminLlmSettingsModelLoadPost: (
      data: ModelLoadBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/settings/model-load`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name ModelUnloadV1AdminLlmSettingsModelUnloadPost
     * @summary 모델명을 기준으로 명시적 언로드 (모든 카테고리에서 내려간 것으로 간주)
     * @request POST:/v1/admin/llm/settings/model-unload
     */
    modelUnloadV1AdminLlmSettingsModelUnloadPost: (
      data: ModelLoadBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/settings/model-unload`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name CompareModelsListV1AdminLlmCompareModelsGet
     * @summary 최근 평가 결과 기준 모델 비교 목록 => 카테고리별 평가 기준 목록.
     * @request GET:/v1/admin/llm/compare-models
     */
    compareModelsListV1AdminLlmCompareModelsGet: (
      query: {
        /** Category */
        category: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/compare-models`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name GetPromptsV1AdminLlmPromptsGet
     * @summary 카테고리별 프롬프트 목록 조회
     * @request GET:/v1/admin/llm/prompts
     */
    getPromptsV1AdminLlmPromptsGet: (
      query: {
        /** Category */
        category: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/prompts`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin LLM
     * @name CreatePromptRouteV1AdminLlmPromptsPost
     * @summary 프롬프트 생성
     * @request POST:/v1/admin/llm/prompts
     */
    createPromptRouteV1AdminLlmPromptsPost: (
      query: {
        /** Category */
        category: string;
      },
      data: CreatePromptBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/prompts`,
        method: "POST",
        query: query,
        body: data,
        type: ContentType.Json,
        format: "json",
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
    getPromptRouteV1AdminLlmPromptPromptIdGet: (
      promptId: number,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/prompt/${promptId}`,
        method: "GET",
        format: "json",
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
    updatePromptRouteV1AdminLlmPromptPromptIdPut: (
      promptId: number,
      data: UpdatePromptBodyType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/prompt/${promptId}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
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
    deletePromptRouteV1AdminLlmPromptPromptIdDelete: (
      promptId: number,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/prompt/${promptId}`,
        method: "DELETE",
        format: "json",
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
    testPromptRouteV1AdminLlmPromptPromptIdPost: (
      promptId: number,
      data: Record<string, any> | null,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/admin/llm/prompt/${promptId}`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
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
    ssoLoginV1SsoLoginPost: (
      data: CompanyUserInfoType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/v1/sso/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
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
        method: "GET",
        format: "json",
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
        method: "POST",
        format: "json",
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
        method: "GET",
        format: "json",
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
        method: "GET",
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
    companyLoginMockCompanyLoginPost: (
      data: BodyCompanyLoginMockCompanyLoginPostType,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationErrorType>({
        path: `/mock-company/login`,
        method: "POST",
        body: data,
        type: ContentType.UrlEncoded,
        format: "json",
        ...params,
      }),
  };
}
