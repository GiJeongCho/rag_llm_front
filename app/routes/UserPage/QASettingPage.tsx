import classNames from 'classnames/bind';
import { useParams } from 'react-router';
import useWorkspaceDetailQuery from '~/features/User/QASetting/hooks/useWorkspaceDetailQuery';
import UserLLMSetting from '~/features/User/QASetting/UserLLMSetting';
import UserVectorSearchSetting from '~/features/User/QASetting/UserVectorSearchSetting';
import Loading from '~/shared/ui/Loading/Loading';
import styles from './QASettingPage.module.scss';

const cx = classNames.bind(styles);

//TODO LLMSetting, VectorDBSetting에 관한 설정api호출을 여기서 해서 각 세팅컴포넌트에 props로 주입하도록.
//TODO ActionButtons에 폼 필드에 따른 업데이트 로직을 모두 넣어야함
const QASettingPage = () => {
    const { slug } = useParams();
    const { data: workspaceData, isLoading, isError } = useWorkspaceDetailQuery(slug);
    console.log('workspaceData', workspaceData);
    // ✅ 파라미터 가드
    if (!slug) return <div>워크스페이스를 찾을 수 없습니다.</div>;
    // ✅ 로딩 상태 처리
    if (isLoading) return <Loading size="lg" variant="gradient_circle" className="fullpage" />;
    // ✅ 에러 상태 처리
    if (isError) return <div>워크스페이스 설정을 불러오지 못했습니다.</div>;
    return (
        <div className={cx('container')}>
            <header>설정</header>
            <section className={cx('wrapper')}>
                <div className={cx('content')}>
                    <h3>Q&A LLM 설정</h3>
                    <main>
                        <UserLLMSetting workspaceData={workspaceData} />
                    </main>
                </div>
                <div className={cx('content')}>
                    <h3>벡터 데이터베이스</h3>
                    <main>
                        <UserVectorSearchSetting workspaceSlug={slug} workspaceData={workspaceData} />
                    </main>
                </div>
            </section>
            <div className={cx('btn_container')}>
                <button className={cx('custom-btn')}>설정 초기화</button>
                <button className={cx('custom-btn-primary')}>설정 업데이트</button>
            </div>
        </div>
    );
};

export default QASettingPage;
