// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import type { MermaidConfig } from 'mermaid';
import { Streamdown } from 'streamdown';
import formatThinkingDuration from '~/shared/hooks/useReasoningHooks/useFormatThinkingDuration';
import { useReasoningParser } from '~/shared/hooks/useReasoningHooks/useReasoningParser';
import styles from './ClientStreamdown.module.scss';

const cx = classNames.bind(styles);

type ClientStreamdownProps = {
    children: string;
    showAvatar?: boolean;
    reasoningDuration?: number;
};

const ClientStreamdown = ({ children, showAvatar = false, reasoningDuration }: ClientStreamdownProps) => {
    const { reasoning, answer, isReasoning, elapsedTime } = useReasoningParser(children);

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
                {isReasoning && (
                    <details className={cx('reasoning_section')} open>
                        <summary className={cx('reasoning_summary')}>
                            <img src="/icon-up.svg" alt="collapse" className={cx('icon', 'icon_open')} />
                            <img src="/icon-down.svg" alt="expand" className={cx('icon', 'icon_closed')} />
                            {durationText}
                        </summary>
                        {reasoning && <div className={cx('reasoning_content')}>{reasoning}</div>}
                    </details>
                )}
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
