import classNames from 'classnames/bind';
import { useMemo, useState } from 'react';
import ClientStreamdown from '~/shared/ui/Markdown/ClientStreamdown';
import styles from './ResultPanel.module.scss';

const cx = classNames.bind(styles);

type ResultPanelProps = {
    title?: string;
    data?: any;
    className?: string;
};

const CHARS_PER_PAGE = 2000; // 페이지당 문자 수 (조정 가능

const ResultPanel = ({ title = '제목', data }: ResultPanelProps) => {
    const [currentPage, setCurrentPage] = useState(1);

    // 텍스트를 페이지별로 분할
    const pages = useMemo(() => {
        if (!data) return [];

        const chunks: string[] = [];
        let currentChunk = '';
        let charCount = 0;

        // 줄 단위로 나눠서 페이지 구성 (단어 중간에 끊기지 않도록)
        const lines = data.split('\n');

        for (const line of lines) {
            const lineLength = line.length + 1; // +1 for newline

            if (charCount + lineLength > CHARS_PER_PAGE && currentChunk) {
                chunks.push(currentChunk.trim());
                currentChunk = line + '\n';
                charCount = lineLength;
            } else {
                currentChunk += line + '\n';
                charCount += lineLength;
            }
        }

        if (currentChunk) {
            chunks.push(currentChunk.trim());
        }

        return chunks.length > 0 ? chunks : [''];
    }, [data]);

    const totalPages = Math.max(pages.length, 1);
    const currentPageData = pages[currentPage - 1] || '';

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    // 데이터 변경 시 첫 페이지로 리셋
    useState(() => {
        setCurrentPage(1);
    });

    return (
        <section className={cx('result')}>
            <header className={cx('result_bar')}>
                <h3 className={cx('result_title')}>{title}</h3>
                <div className={cx('result_actions')}>
                    <button className={cx('icon_btn', 'download_btn')} aria-label="공유"></button>
                    <button className={cx('icon_btn', 'copy_btn')} aria-label="복사">
                        📄
                    </button>
                    <button className={cx('icon_btn', 'like_btn')} aria-label="좋아요">
                        👍
                    </button>
                    <button className={cx('icon_btn', 'dislike_btn')} aria-label="싫어요">
                        👎
                    </button>
                </div>
            </header>
            <div className={cx('divider')} />
            <article className={cx('result_view')}>
                {data ? (
                    <ClientStreamdown>{currentPageData}</ClientStreamdown>
                ) : (
                    <p className={cx('muted')}>요약 결과가 여기에 표시됩니다.</p>
                )}
            </article>

            {/* 페이지 네비게이션 */}
            {data && (
                <footer className={cx('result_pager')}>
                    <span>page</span>
                    <button className={cx('pager_btn')} aria-label="prev" onClick={handlePrevPage} disabled={currentPage === 1}>
                        ‹
                    </button>
                    <span>
                        {currentPage} / {totalPages}
                    </span>
                    <button className={cx('pager_btn')} aria-label="next" onClick={handleNextPage} disabled={currentPage === totalPages}>
                        ›
                    </button>
                </footer>
            )}
        </section>
    );
};

export default ResultPanel;
