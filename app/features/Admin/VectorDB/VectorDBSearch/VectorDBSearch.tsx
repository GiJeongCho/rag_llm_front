import { useState, useEffect } from "react";
import styles from "./VectorDBSearch.module.scss";
import classNames from "classnames/bind";
import SearchMethodSelector from "./SearchMethodSelector";
import TopKSelector from "./TopKSelector";
import UserSecurityLevelSelector from "./UserSecurityLevelSelector";
import SearchInput from "./SearchInput";
import ResultDisplay from "./ResultDisplay";

import api from "../../../../api";


const cx = classNames.bind(styles);

const VectorDBSearch = () => {
    const [searchType, setSearchType] = useState<"rag" | "file">("rag");
    const [vectorFiles, setVectorFiles] = useState<any[]>([]);
    const [allVectorFiles, setAllVectorFiles] = useState<any[]>([]);
    const [vectorOverview, setVectorOverview] = useState<any>(null);
    const [selectedTaskType, setSelectedTaskType] = useState<string>("doc_gen");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);


    const [resultText, setResultText] = useState<string>("");
    const [topK, setTopK] = useState<number>(0);
    const [securityLevel, setSecurityLevel] = useState<number>(0);
    const [searchMode, setSearchMode] = useState<string>("similarity");


    // API 호출을 useEffect로 이동
    useEffect(() => {
        const fetchVectorFiles = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await api.v1.listVectorFilesOverviewV1AdminVectorFilesOverviewGet();
                console.log('Vector files response:', response);

                // API 응답 데이터 처리
                const data = response.data;
                console.log('API data:', data);
                setVectorOverview(data);

                // 전체 데이터 저장 및 파일 제목만 추출
                let filesArray: string[] = [];

                if (data && data.items) {
                    // 전체 원본 데이터 저장
                    setAllVectorFiles(data.items);

                    // 파일 제목만 추출
                    filesArray = data.items.map((item: any) => {
                        if (typeof item === 'string') return item;
                        return item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown';
                    });
                } else if (data && data.files) {
                    setAllVectorFiles(data.files);
                    filesArray = data.files.map((file: any) => {
                        if (typeof file === 'string') return file;
                        return file.name || file.filename || 'Unknown';
                    });
                } else if (Array.isArray(data)) {
                    setAllVectorFiles(data);
                    filesArray = data.map((item: any) => {
                        if (typeof item === 'string') return item;
                        return item.name || item.filename || 'Unknown';
                    });
                } else {
                    console.log('data structure:', Object.keys(data || {}));
                }

                setVectorFiles(filesArray);
            } catch (err: any) {
                console.error('Error fetching vector files:', err);

                // 더 자세한 에러 정보 표시
                let errorMessage = '벡터 파일을 불러오는데 실패했습니다.';

                if (err.code === 'NETWORK_ERROR' || err.message === 'Network Error') {
                    errorMessage = `네트워크 에러: 서버에 연결할 수 없습니다. (${api.instance.defaults.baseURL})`;
                } else if (err.response) {
                    // 서버에서 응답을 받았지만 에러 상태
                    errorMessage = `서버 에러: ${err.response.status} - ${err.response.statusText}`;
                } else if (err.request) {
                    // 요청은 보냈지만 응답을 받지 못함
                    errorMessage = `요청 실패: 서버가 응답하지 않습니다. (${api.instance.defaults.baseURL})`;
                } else {
                    errorMessage = `에러: ${err.message}`;
                }

                setError(errorMessage);
            } finally {
                setIsLoading(false);
            }
        };

        fetchVectorFiles();
    }, []);

    // 작업 유형에 따른 필터링 함수
    const filterFilesByTaskType = (taskType: string) => {
        const filteredItems = allVectorFiles.filter((item: any) => item.taskType === taskType);
        const filteredFileNames = filteredItems.map((item: any) =>
            item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown'
        );
        setVectorFiles(filteredFileNames);
    };

    // 실행 버튼 클릭 핸들러
    const handleExecute = () => {
        if (searchType === "rag") {
            filterFilesByTaskType(selectedTaskType);
        } else {
            // 파일 모드일 때는 전체 파일 표시
            const allFileNames = allVectorFiles.map((item: any) =>
                item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown'
            );
            setVectorFiles(allFileNames);
        }
    };

    // 작업 유형 변경 핸들러
    const handleTaskTypeChange = (taskType: string) => {
        setSelectedTaskType(taskType);
    };

    // 파일 검색 핸들러
    const handleFileSearch = (searchTerm: string) => {
        if (!searchTerm.trim()) {
            // 검색어가 비어있으면 전체 파일 표시
            const allFileNames = allVectorFiles.map((item: any) =>
                item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown'
            );
            setVectorFiles(allFileNames);
        } else {
            // 검색어가 포함된 파일만 필터링
            const filteredItems = allVectorFiles.filter((item: any) => {
                const fileName = item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || '';
                return fileName.toLowerCase().includes(searchTerm.toLowerCase());
            });
            const filteredFileNames = filteredItems.map((item: any) =>
                item.fileName || item.name || item.filename || item.title || item.doc_id || item.file_name || 'Unknown'
            );
            setVectorFiles(filteredFileNames);
        }
    };

    if (isLoading) {
        return (
            <div className={cx("vector_db_search")}>
                <div className={cx("main_panel")}>
                    <div style={{ textAlign: 'center', fontSize: '22px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <div className={cx("result")}>💖✨💞💫 파일을 불러오는 중💖✨💞💫</div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={cx("vector_db_search")}>
                <div className={cx("main_panel")}>
                    <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
                        <h3>에러 발생</h3>
                        <p>{error}</p>
                        <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
                            <p>가능한 해결 방법:</p>
                            <ul style={{ textAlign: 'left', display: 'inline-block' }}>
                                <li>백엔드 서버가 실행 중인지 확인하세요</li>
                                <li>서버 URL이 올바른지 확인하세요: {api.instance.defaults.baseURL}</li>
                                <li>방화벽이나 네트워크 설정을 확인하세요</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return <div className={cx("vector_db_search")}>
        <div className={cx("main_panel")}>
            <div className={cx("flex")}>
                <div className={cx("right")}>
                    <h1 className={cx("title")}>백터 DB 조회</h1>
                    <div className={cx("selector")}>
                        <SearchMethodSelector />
                        <TopKSelector />
                        <UserSecurityLevelSelector />
                        <SearchInput
                            searchType={searchType}
                            onSearchTypeChange={setSearchType}
                            onTaskTypeChange={handleTaskTypeChange}
                            onExecute={handleExecute}
                            onFileSearch={handleFileSearch}
                        />
                    </div>
                </div>
                <div className={cx("result")}>
                    <ResultDisplay
                        mode={searchType}
                        documents={vectorFiles}
                        resultText={
                            searchType === "rag" ? "답변 내용입니다~~❄️💞🐤🎉✨🌸💖💫🩵" : undefined
                        }
                    />
                </div>
            </div>
        </div>
    </div>;
};

export default VectorDBSearch;