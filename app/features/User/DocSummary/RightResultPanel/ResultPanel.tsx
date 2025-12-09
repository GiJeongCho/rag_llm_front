import classNames from 'classnames/bind';
import { useEffect, useMemo, useRef, useState } from 'react';
import useChatFeedbackMutation from '~/shared/hooks/useChatFeedbackMutation';
import ClientStreamdown from '~/shared/ui/Markdown/ClientStreamdown';
import ResponseActions from '~/shared/ui/ResponseAction/ResponseActions';
import styles from './ResultPanel.module.scss';
import NextIcon from '/public/next.svg';
import PrevIcon from '/public/prev.svg';
const cx = classNames.bind(styles);
import useI18n from '~/shared/hooks/useI18n';

type ResultPanelProps = {
    title?: string;
    data?: any;
    className?: string;
    maxPageHeight?: number; // 픽셀 단위 페이지 최대 높이
    isStreaming?: boolean;
    slug?: string;
    category?: 'summary' | 'doc_gen';
    subcategory?: 'report' | 'business_trip' | 'meeting' | null;
    chatId?: number; //피드백용
    modelName?: string;
    promptId?: number;
};

const MAX_PAGE_HEIGHT = 778; // 기본 페이지 높이 (px)

const ResultPanel = ({
    title = '제목',
    data,
    maxPageHeight = MAX_PAGE_HEIGHT,
    subcategory = null,
    isStreaming,
    slug,
    category,
    chatId,
    modelName,
    promptId,
}: ResultPanelProps) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [autoFollow, setAutoFollow] = useState(true);
    const prevTotalPagesRef = useRef(1);
    const [feedbackSubmitted, setFeedbackSubmitted] = useState(false); // 추가
    const { tx } = useI18n();
    
    // 피드백 mutation
    const feedbackMutation = useChatFeedbackMutation({
        slug: slug || '',
        category,
        subcategory,
        onSuccess: () => {
            console.log('피드백 저장 성공');
            setFeedbackSubmitted(true); // 추가
        },
        onError: (error: any) => {
            console.error('피드백 저장 실패:', error);
            const errorMessage = error?.response?.data?.detail || '';
            if (error?.response?.status === 400 && errorMessage.includes('이미 피드백이 제출된')) {
                setFeedbackSubmitted(true);
                alert('이미 피드백을 제출하셨습니다.');
            } else {
                alert('피드백 저장에 실패했습니다. 다시 시도해주세요.');
            }
        },
    });

    // 마크다운 블록 단위로 분할하여 높이 기반 페이지네이션
    const pages = useMemo(() => {
        if (!data) return [];

        // 블록 단위로 분리 (표, 코드블록 등을 완전하게 유지)
        const lines = data.split('\n');
        const blocks: string[] = [];
        let currentBlock = '';
        let inCodeBlock = false;
        let inTable = false;

        for (const line of lines) {
            const trimmedLine = line.trim();
            // 코드블록 시작/종료 감지
            if (trimmedLine.startsWith('```')) {
                inCodeBlock = !inCodeBlock;
                currentBlock += line + '\n';
                if (!inCodeBlock && currentBlock.trim()) {
                    blocks.push(currentBlock.trim());
                    currentBlock = '';
                }
                continue;
            }
            // 코드블록 안에서는 계속 추가
            if (inCodeBlock) {
                currentBlock += line + '\n';
                continue;
            }
            // 표 라인 감지 (|로 시작하고 끝나거나 구분선)
            const isTableLine = /^\|.+\|$/.test(trimmedLine) || /^[-:|]+$/.test(trimmedLine);
            if (isTableLine) {
                if (!inTable && currentBlock.trim()) {
                    // 이전 블록 저장 후 표 시작
                    blocks.push(currentBlock.trim());
                    currentBlock = '';
                }
                inTable = true;
                currentBlock += line + '\n';
                continue;
            }
            // 표가 끝났을 때
            if (inTable && !isTableLine) {
                if (currentBlock.trim()) {
                    blocks.push(currentBlock.trim());
                    currentBlock = '';
                }
                inTable = false;
            }
            // 헤딩 감지
            const isHeading = /^#{1,6}\s/.test(trimmedLine);
            if (isHeading && currentBlock.trim()) {
                blocks.push(currentBlock.trim());
                currentBlock = line + '\n';
                continue;
            }
            // 빈 줄로 블록 구분 (표 안이 아닐 때만)
            if (trimmedLine === '' && currentBlock.trim() && !inTable) {
                blocks.push(currentBlock.trim());
                currentBlock = '';
                continue;
            }
            // 기본적으로 현재 블록에 추가
            currentBlock += line + '\n';
        }

        if (currentBlock.trim()) {
            blocks.push(currentBlock.trim());
        }

        // 블록을 페이지로 그룹화 (높이 추정)
        const chunks: string[] = [];
        let currentChunk = '';
        let estimatedHeight = 0;

        for (const block of blocks) {
            // 블록 높이 추정 (대략적)
            const lines = block.split('\n').length;
            const hasCodeBlock = block.includes('```');
            const hasTable = block.includes('|');
            const hasHeading = /^#{1,6}\s/.test(block);

            let blockHeight = lines * 24; // 기본 라인 높이
            if (hasCodeBlock) blockHeight += 40; // 코드블록 패딩
            if (hasTable) blockHeight = lines * 40; // 표는 높이가 더 큼
            if (hasHeading) blockHeight += 20; // 헤딩 마진

            // 페이지 높이 초과 시 새 페이지
            if (estimatedHeight + blockHeight > maxPageHeight && currentChunk) {
                chunks.push(currentChunk.trim());
                currentChunk = block + '\n\n';
                estimatedHeight = blockHeight;
            } else {
                currentChunk += block + '\n\n';
                estimatedHeight += blockHeight;
            }
        }

        if (currentChunk.trim()) {
            chunks.push(currentChunk.trim());
        }

        return chunks.length > 0 ? chunks : [''];
    }, [data, maxPageHeight]);

    const totalPages = Math.max(pages.length, 1);
    const currentPageData = pages[currentPage - 1] || '';

    // 페이지 수가 증가하면 자동으로 마지막 페이지로
    useEffect(() => {
        if (autoFollow && totalPages > prevTotalPagesRef.current) {
            setCurrentPage(totalPages);
        }
        prevTotalPagesRef.current = totalPages;
    }, [totalPages, autoFollow]);

    // data가 비어있으면 리셋
    useEffect(() => {
        if (!data) {
            setCurrentPage(1);
            setAutoFollow(true);
        }
    }, [data]);

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
            setAutoFollow(false);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            const newPage = currentPage + 1;
            setCurrentPage(newPage);
            setAutoFollow(newPage === totalPages);
        }
    };

    const handleLike = () => {
        if (!chatId || !slug) {
            console.warn('chatId 또는 slug가 없습니다');
            return;
        }

        feedbackMutation.mutate({
            chatId,
            like: true,
            modelName: modelName || '', // 필요하면 prop으로 전달
            promptId: promptId,
        });
    };

    const handleDislike = () => {
        if (!chatId || !slug) {
            console.warn('chatId 또는 slug가 없습니다');
            return;
        }

        feedbackMutation.mutate({
            chatId,
            like: false,
            modelName: modelName || '',
            promptId: promptId,
        });
    };

    // console.log('data', data);
    // console.log('chatId', chatId);
    // console.log('slug', slug);
    // console.log('modelName', modelName);
    // console.log('promptId', promptId);
    return (
        <section className={cx('result')}>
            <header className={cx('result_bar')}>
                <h3 className={cx('result_title')}>{title}</h3>
                <ResponseActions
                    content={data}
                    messageId={data}
                    onLike={handleLike}
                    onDislike={handleDislike}
                    disabled={!data || !chatId || !modelName}
                />
            </header>
            <div className={cx('divider')} />
            <article className={cx('result_view')}>
                {/* {isStreaming && <Loading size="sm" centered={false} variant="default" />} */}
                {data ? (
                    <ClientStreamdown showAvatar={false}>{currentPageData}</ClientStreamdown>
                ) : (
                    <p className={cx('muted')}>{tx('요약 결과가 여기에 표시됩니다.', 'The summary result will be displayed here.')}</p>
                )}
            </article>

            {/* 페이지 네비게이션 */}
            <footer className={cx('result_pager')}>
                <span>page</span>
                <button className={cx('pager_btn')} aria-label="prev" onClick={handlePrevPage} disabled={currentPage === 1}>
                    <img src={PrevIcon} alt="Prev" />
                </button>
                <span>
                    {currentPage} / {totalPages}
                </span>
                <button className={cx('pager_btn')} aria-label="next" onClick={handleNextPage} disabled={currentPage === totalPages}>
                    <img src={NextIcon} alt="Next" />
                </button>
            </footer>
        </section>
    );
};

export default ResultPanel;
