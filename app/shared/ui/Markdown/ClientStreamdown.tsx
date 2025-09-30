// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import { Suspense, useEffect, useRef } from 'react';
import { Streamdown } from 'streamdown';
import styles from './Markdown.module.scss';

const cx = classNames.bind(styles);

const ClientStreamdown = ({ children }: { children: string }) => {
    const rootRef = useRef<HTMLDivElement | null>(null);

    // useEffect(() => {
    //     console.log('🎨 Streamdown rendering with length:', children.length); // 디버깅용
    //     const root = rootRef.current;
    //     if (!root) return;
    //     root.querySelectorAll('[data-streamdown="code-block"].dark\\:hidden, [data-streamdown="code-block"] .dark\\:hidden').forEach(el =>
    //         el.remove()
    //     );
    //     root.querySelectorAll('[data-streamdown="code-block"].dark\\:block, [data-streamdown="code-block"] .dark\\:block').forEach(el => {
    //         (el as HTMLElement).style.display = 'block';
    //         (el as HTMLElement).classList.remove('hidden');
    //     });
    // }, [children]);
    useEffect(() => {
        console.log('🎨 Streamdown rendering with length:', children.length);
    }, [children]);

    return (
        <Suspense
            fallback={
                <div className={cx('markdown')}>
                    <pre style={{ whiteSpace: 'pre-wrap' }}>{children}</pre>
                </div>
            }>
            <div ref={rootRef} className={cx('markdown')}>
                <Streamdown
                    // key={`sd-${children?.length || 0}`}
                    parseIncompleteMarkdown={true}
                    components={{ p: 'div' }}
                    // shikiTheme={['github-dark', 'github-dark']}
                    allowedImagePrefixes={['*']}
                    allowedLinkPrefixes={['*']}>
                    {children}
                </Streamdown>
            </div>
        </Suspense>
    );
};
export default ClientStreamdown;
