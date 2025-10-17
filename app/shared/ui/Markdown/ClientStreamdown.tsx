// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import type { MermaidConfig } from 'mermaid';
import { Streamdown } from 'streamdown';
import { parseReasoningResponse } from '~/shared/lib/reasoningParser';
import styles from './ClientStreamdown.module.scss';
const cx = classNames.bind(styles);
type ClientStreamdownProps = {
    children: string;
    showAvatar?: boolean;
};

const ClientStreamdown = ({ children, showAvatar = false }: ClientStreamdownProps) => {
    const { reasoning, answer } = parseReasoningResponse(children);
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
                <img src="/logo.png" style={{ width: '19px' }} alt="AI" />
                {reasoning && (
                    <details className={cx('reasoning_section')}>
                        <summary className={cx('reasoning_summary')}>thought for ..</summary>
                        <div className={cx('reasoning_content')}>{reasoning}</div>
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
