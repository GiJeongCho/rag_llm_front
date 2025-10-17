// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import { Streamdown } from 'streamdown';
import { parseReasoningResponse } from '~/shared/lib/reasoningParser';
import styles from './ClientStreamdown.module.scss';

const cx = classNames.bind(styles);

const ClientStreamdown = ({ children }: { children: string }) => {
    const { reasoning, answer } = parseReasoningResponse(children);
    return (
        <div className={cx('markdown')}>
            {reasoning && (
                <details className={cx('reasoning_section')}>
                    <summary className={cx('reasoning_summary')}>think... 추론 과정</summary>
                    <div className={cx('reasoning_content')}>{reasoning}</div>
                </details>
            )}
            <Streamdown
                parseIncompleteMarkdown={true}
                // components={{ p: 'div' }}
                shikiTheme={['github-light', 'github-dark']}
                // allowedImagePrefixes={['*']}
                // allowedLinkPrefixes={['*']}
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
