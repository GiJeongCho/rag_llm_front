import classNames from 'classnames/bind';
import type { ReactNode } from 'react';
import ClientStreamdown from '~/shared/ui/Markdown/ClientStreamdown';
import styles from './ResultPanel.module.scss';

const cx = classNames.bind(styles);

type ResultPanelProps = {
    title?: string;
    data?: any;
    rightHeader?: ReactNode;
    className?: string;
};

const ResultPanel = ({ title = '제목', data }: ResultPanelProps) => {
    return (
        <>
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
                    {data ? <ClientStreamdown>{data}</ClientStreamdown> : <p className={cx('muted')}>요약 결과가 여기에 표시됩니다.</p>}
                </article>
                <footer className={cx('result_pager')}>
                    <span>page</span>
                    <button className={cx('pager_btn')} aria-label="prev">
                        ‹
                    </button>
                    <span>1 / 2</span>
                    <button className={cx('pager_btn')} aria-label="next">
                        ›
                    </button>
                </footer>
            </section>
        </>
    );
};

export default ResultPanel;
