import { useNavigate } from 'react-router';
import classNames from 'classnames/bind';
import styles from './Error.module.scss';
import { useTheme } from '~/shared/hooks/useTheme';

const cx = classNames.bind(styles);

type ErrorProps = {
    code?: number | string;
    title?: string;
    message?: string;
    showHomeButton?: boolean;
};

const ErrorComponent = ({ 
    code = 404, 
    title = '페이지를 찾을 수 없습니다', 
    message = '요청하신 페이지가 사라졌거나 잘못된 경로입니다.',
    showHomeButton = true
}: ErrorProps) => {
    const navigate = useNavigate();
    const theme = useTheme();

    // 라이트 모드(배경 밝음) -> 로고 어두움(dark)
    // 다크 모드(배경 어두움) -> 로고 밝음(light)
    const errorIcon = theme === 'dark' ?  '/coreiq-logo-dark.svg' : '/coreiq-logo-light.svg' ;

    return (
        <div className={cx('error_container')}>
            <div className={cx('icon_wrap')}>
                <img src={errorIcon} alt="Error" />
            </div>
            <div className={cx('content')}>
                <h1>{code && <span style={{color: 'var(--primary)', marginRight: 8}}>{code}</span>} {title}</h1>
                <p>{message}</p>
                {showHomeButton && (
                    <button className={cx('button')} onClick={() => navigate('/')}>
                        홈으로 돌아가기
                    </button>
                )}
            </div>
        </div>
    );
};

export default ErrorComponent;