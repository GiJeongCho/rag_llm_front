import classNames from 'classnames/bind';
import ContextMenu from '~/shared/ui/ContextMenu/ContextMenu';
import styles from './LanguageMenu.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type LanguageMenuProps = {
  variant?: 'user' | 'admin';
  collapsed?: boolean;
};

const LanguageMenu = ({ variant = 'user', collapsed = false }: LanguageMenuProps) => {
  const { lang, setLang, tx } = useI18n();
  const triggerClass = variant === 'admin' ? 'menu_trigger_admin' : 'menu_trigger_user';

  const label = tx('언어', 'Language');
  const current = lang === 'en' ? 'English' : '한국어';

  const trigger = (
    <div className={cx(triggerClass)} title={label} aria-label={label}>
      <img className={cx('icon')} src="/translate.svg" alt="translate" />
      <span className={cx('label_wrap', { collapsed })}>
        <span>{current}</span>
      </span>
    </div>
  );

  return (
    <ContextMenu trigger={trigger} position="right start">
      <div role="menu">
        <button type="button" onClick={() => setLang('ko')} style={{ padding: '0.5rem 0.75rem', width: '100%', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer' }}>
          한국어
        </button>
        <button type="button" onClick={() => setLang('en')} style={{ padding: '0.5rem 0.75rem', width: '100%', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer' }}>
          English
        </button>
      </div>
    </ContextMenu>
  );
};

export default LanguageMenu;


