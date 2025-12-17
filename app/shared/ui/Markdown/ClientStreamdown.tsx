// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import type { MermaidConfig } from 'mermaid';
import { Streamdown } from 'streamdown';
import formatThinkingDuration from '~/shared/hooks/useReasoningHooks/useFormatThinkingDuration';
import { useReasoningParser } from '~/shared/hooks/useReasoningHooks/useReasoningParser';
import Loading from '../Loading/Loading';
import styles from './ClientStreamdown.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type ClientStreamdownProps = {
    children: string;
    showAvatar?: boolean;
    reasoningDuration?: number;
    sources?: any[];
};

const ClientStreamdown = ({ children, showAvatar = false, reasoningDuration, sources }: ClientStreamdownProps) => {
    const { tx } = useI18n();

    const skipTimer = reasoningDuration !== undefined && reasoningDuration !== null;
    const { reasoning, answer, isReasoning, isComplete, elapsedTime } = useReasoningParser(children, skipTimer);

    const displayDuration = reasoningDuration ?? elapsedTime;
    const durationText = `thought for ${formatThinkingDuration(displayDuration)}`;

    const mermaidConfig: MermaidConfig = {
        theme: 'dark',
        themeVariables: {
            primaryColor: '#ff0000',
            primaryTextColor: '#fff',
        },
    };
    return (
        <div className={cx('markdown')}>
            {/* 스트리밍 중이고 아바타 표시가 켜져 있을 때 */}
            <div className={cx('avatar_wrapper')}>
                {showAvatar && <img src="/logo.png" style={{ width: '19px' }} alt="AI" />}
                {/* ✅ Sources 표시 (reasoning 위에) */}
                <div className={cx('sources_wrapper')}>
                    {sources && sources.length > 0 && (
                        <details className={cx('sources_section')}>
                            <summary className={cx('sources_summary')}>
                                {tx('찾은 문서 소스', 'Found document sources')} 
                                <img src="/icon-up.svg" alt="collapse" className={cx('icon', 'icon_open')} />
                                <img src="/icon-down.svg" alt="expand" className={cx('icon', 'icon_closed')} />
                            </summary>
                            <ul className={cx('sources_list')}>
                                {sources.map((source, idx) => (
                                    <li key={idx} className={cx('source_item')}>
                                        {source.title || `문서 ${idx + 1}`} / {source.page} 페이지
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}
                    {isReasoning && (
                        <details className={cx('reasoning_section')} open>
                            <summary className={cx('reasoning_summary')}>
                                {!showAvatar && !isComplete && <Loading size="sm" centered={false} message="" variant="default" />}
                                {durationText}
                                <img src="/icon-up.svg" alt="collapse" className={cx('icon', 'icon_open')} />
                                <img src="/icon-down.svg" alt="expand" className={cx('icon', 'icon_closed')} />
                            </summary>
                            {reasoning && <div className={cx('reasoning_content')}>{reasoning}</div>}
                        </details>
                    )}
                </div>
            </div>
            <Streamdown
                parseIncompleteMarkdown={true}
                shikiTheme={['github-light', 'github-dark']}
                mermaidConfig={mermaidConfig}
                controls={{
                    table: true,
                    code: true,
                    mermaid: true,
                }}>
                {answer}
            </Streamdown>
        </div>
    );
};

export default ClientStreamdown;
