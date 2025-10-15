// app/shared/ui/Markdown/ClientStreamdown.tsx
import classNames from 'classnames/bind';
import { Streamdown } from 'streamdown';
import styles from './ClientStreamdown.module.scss';

const cx = classNames.bind(styles);

const ClientStreamdown = ({ children }: { children: string }) => {
    return (
        <div className={cx('markdown')}>
            <Streamdown
                parseIncompleteMarkdown={true}
                components={{ p: 'div' }}
                shikiTheme={['github-dark', 'github-dark']}
                allowedImagePrefixes={['*']}
                allowedLinkPrefixes={['*']}>
                {children}
            </Streamdown>
        </div>
    );
};

export default ClientStreamdown;
