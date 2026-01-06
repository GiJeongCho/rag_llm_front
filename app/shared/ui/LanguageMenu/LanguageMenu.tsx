import classNames from 'classnames/bind';
import ContextMenu from '~/shared/ui/ContextMenu/ContextMenu';
import styles from './LanguageMenu.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type LanguageMenuProps = {
    variant?: 'user' | 'admin';
    collapsed?: boolean;
    className?: string;
    triggerClassName?: string;
};

const LanguageMenu = ({ variant = 'user', collapsed = false, className, triggerClassName }: LanguageMenuProps) => {
    const { lang, setLang, tx } = useI18n();
    const triggerClass = variant === 'admin' ? 'menu_trigger_admin' : 'menu_trigger_user';

    const label = tx('언어', 'Language');
    const current = lang === 'en' ? 'English' : '한국어';

    const trigger = (
        <div className={`${cx(triggerClass)} ${className || ''}`} title={label} aria-label={label}>
            <img className={cx('icon')} src="/translate.svg" alt="translate" />
            <span className={cx('label_wrap', { collapsed })}>
                <span>{current}</span>
            </span>
        </div>
    );

    return (
        <ContextMenu
            trigger={trigger}
            position="right start"
            triggerClassName={triggerClassName}
            className={cx('hover')}
            panelClassName={cx('menu_panel')}
        >
            <div role="menu">
                <button type="button" className={cx('menu_option_btn')} onClick={() => setLang('ko')}>
                    <span>한국어</span>
                    <span className={cx('check')}>{lang === 'ko' ? '✓' : ''}</span>
                </button>
                <button type="button" className={cx('menu_option_btn')} onClick={() => setLang('en')}>
                    <span>English</span>
                    <span className={cx('check')}>{lang === 'en' ? '✓' : ''}</span>
                </button>
            </div>
        </ContextMenu>
    );
};

export default LanguageMenu;
