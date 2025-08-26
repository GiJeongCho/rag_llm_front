import Error from '~/features/Error/Error'

const ErrorPage = () => {
    //TODO 이렇게 괜히 페이지 > feature단위로 나눈 이유는 물론 에러페이지에 뭐가 필요하겠는가,
    //TODO 만약 api호출로 서버상태를 관리해서 렌더링을 시킬때 page단위 -> 하위 컴포넌트로 주입시킬수도 있고,
    //TODO 로직이 복잡해질때 분리할 수 있다. 쓰기 나름. 근데 반드시 여러개로 분리해야할 일이 생긴다
    return <Error/>;
}

export default ErrorPage