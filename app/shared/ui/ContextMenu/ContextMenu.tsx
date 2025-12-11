import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import classNames from 'classnames/bind';
import { type ReactNode } from 'react';
import styles from './ContextMenu.module.scss';

const cx = classNames.bind(styles);

type ContextMenuRenderProps = {
    close: () => void;
};

type ContextMenuProps = {
    trigger: ReactNode;
    children: ReactNode | ((props: ContextMenuRenderProps) => ReactNode);
    position?: 'top' | 'top start' | 'top end' | 'bottom' | 'bottom start' | 'bottom end' | 'right' | 'right start' | 'right end';
    className?: string;
    triggerClassName?: string;
    panelClassName?: string;
};

const ContextMenu = ({ trigger, children, position = 'bottom start', className, triggerClassName, panelClassName }: ContextMenuProps) => {
    return (
        <Popover className={cx('context_menu', className)}>
            {({ close }) => (
                <>
                    <PopoverButton className={cx('context_menu_trigger', triggerClassName)}>{trigger}</PopoverButton>

                    <PopoverPanel anchor={position} className={`${cx('context_menu_panel')} ${panelClassName || ''}`} transition>
                        <div className={cx('context_menu_content')}>{typeof children === 'function' ? children({ close }) : children}</div>
                    </PopoverPanel>
                </>
            )}
        </Popover>
    );
};

export default ContextMenu;
// /* 사용법 예시

// 1. 일반 ReactNode로 사용:
// <ContextMenu trigger={<button>메뉴</button>}>
//    <div>내용</div>
// </ContextMenu>

// # 2) Render Props 사용: 내부에서 드롭다운 닫기 제어(close)
// <ContextMenu trigger={<button>메뉴</button>}>
//    {({ close }) => (
//        <button onClick={close}>닫기</button>
//    )}
// </ContextMenu>

// */
