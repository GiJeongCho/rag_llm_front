import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import styles from './ContextMenuItem.module.scss';

const cx = classNames.bind(styles);

type ContextMenuItemProps = {
    icon?: ReactNode;
    children: ReactNode;
    onClick: () => void;
    variant?: 'default' | 'danger';
};

const ContextMenuItem = ({ icon, children, onClick, variant = 'default' }: ContextMenuItemProps) => {
    return (
        <button className={cx('context_menu_item', variant)} onClick={onClick}>
            {icon && <span className={cx('context_menu_item_icon')}>{icon}</span>}
            <span className={cx('context_menu_item_label')}>{children}</span>
        </button>
    );
};

export default ContextMenuItem;
