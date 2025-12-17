import Error from '~/features/Error/Error';

const ErrorPage = () => {
    // 404 전용 메시지 전달
    return (
        <Error 
            code={404} 
            title="페이지를 찾을 수 없습니다" 
            message="입력하신 주소가 정확한지 다시 한번 확인해주세요." 
        />
    );
};

export default ErrorPage;