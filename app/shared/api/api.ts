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

/** DeleteFilesBody */
export interface DeleteFilesBodyType {
  /**
   * Filestodelete
   * 삭제할 파일 이름 배열
   */
  filesToDelete: string[];
}

/** HTTPValidationError */
export interface HTTPValidationErrorType {
  /** Detail */
  detail?: ValidationErrorType[];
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

/** PDFExtractRequest */
export interface PDFExtractRequestType {
  /** Dir Path */
  dir_path: string;
}

/** RAGSearchRequest */
export interface RAGSearchRequestType {
  /** Query */
  query: string;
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
  /**
   * Model
   * @default "bge"
   */
  model?: string | null;
}

/** SinglePDFIngestRequest */
export interface SinglePDFIngestRequestType {
  /** Pdf Path */
  pdf_path: string;
  /**
   * Model
   * @default "bge"
   */
  model?: string | null;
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
     * @name RagExtractEndpointV1AdminVectorExtractPost
     * @summary PDF 경로를 받아 텍스트와 메타를 추출
     * @request POST:/v1/admin/vector/extract
     */
    ragExtractEndpointV1AdminVectorExtractPost: (
      data: PDFExtractRequestType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/extract`,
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
     * @name UpdateVectorSettingsV1AdminVectorSettingsPut
     * @summary 벡터 설정(임베딩 모델/검색 타입) 변경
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
     * @name ListVectorFilesV1AdminVectorFilesGet
     * @summary 벡터 DB에 저장된 파일 목록 반환
     * @request GET:/v1/admin/vector/files
     */
    listVectorFilesV1AdminVectorFilesGet: (params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/v1/admin/vector/files`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name DeleteVectorFilesV1AdminVectorDeleteDelete
     * @summary 파일 이름 목록을 받아 인덱스에서 삭제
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
     * @name RagIngestFileEndpointV1AdminVectorIngestFilePost
     * @summary 단일 PDF만 벡터 DB에 반영
     * @request POST:/v1/admin/vector/ingest-file
     */
    ragIngestFileEndpointV1AdminVectorIngestFilePost: (
      data: SinglePDFIngestRequestType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/ingest-file`,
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
     * @name RagIngestEndpointV1AdminVectorIngestPost
     * @summary 추출된 모든 텍스트를 임베딩하여 벡터 DB에 저장
     * @request POST:/v1/admin/vector/ingest
     */
    ragIngestEndpointV1AdminVectorIngestPost: (params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/v1/admin/vector/ingest`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin Document
     * @name RagSearchEndpointV1AdminVectorSearchPost
     * @summary 사용자 질의를 받아 벡터 검색 및 스니펫 반환
     * @request POST:/v1/admin/vector/search
     */
    ragSearchEndpointV1AdminVectorSearchPost: (
      data: RAGSearchRequestType,
      params: RequestParams = {},
    ) =>
      this.request<any, void | HTTPValidationErrorType>({
        path: `/v1/admin/vector/search`,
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
     * @name RagDeleteDbEndpointV1AdminVectorDeleteDbPost
     * @summary Milvus Lite의 모든 컬렉션 삭제
     * @request POST:/v1/admin/vector/delete-db
     */
    ragDeleteDbEndpointV1AdminVectorDeleteDbPost: (
      params: RequestParams = {},
    ) =>
      this.request<any, void>({
        path: `/v1/admin/vector/delete-db`,
        method: "POST",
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
