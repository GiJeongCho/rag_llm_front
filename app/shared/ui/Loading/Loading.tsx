import classNames from 'classnames/bind';
import styles from './Loading.module.scss';

const cx = classNames.bind(styles);

export interface LoadingProps {
    /** 로딩 메시지 텍스트 */
    message?: string;
    /** 로딩 스피너 크기 */
    size?: 'sm' | 'md' | 'lg';
    /** 스피너 스타일 */
    variant?: 'default' | 'gradient_circle';
    /** 중앙 정렬 여부 */
    centered?: boolean;
    /** 전체 화면 오버레이 여부 */
    overlay?: boolean;
    /** 추가 클래스명 */
    className?: string;
}

const Loading = ({
    message = '로딩 중...',
    size = 'md',
    variant = 'gradient_circle', // 기본값을 그라데이션으로 변경
    centered = true,
    overlay = false,
    className,
}: LoadingProps) => {
    return (
        <div
            className={cx(
                'loading_container',
                {
                    centered,
                    overlay,
                    [`size_${size}`]: true,
                },
                className
            )}>
            <div className={cx('spinner_wrapper')}>
                <div className={cx('spinner', variant)} />
            </div>
            {message && <p className={cx('message')}>{message}</p>}
        </div>
    );
};

export default Loading;

/*
사용법 예시:

import Loading from "~/shared/ui/Loading/Loading";

<Loading 
  size="sm | md | lg" 
  variant="default | gradient_circle" 
  centered={true | false} 
  overlay={true | false} 
  message={"업로드 중.."}
/>
*/
