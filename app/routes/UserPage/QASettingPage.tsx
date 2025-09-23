import classNames from 'classnames/bind';
import { useParams } from 'react-router';
import QASetting from '~/features/User/QASetting/QASetting';
import ActionButtons from '~/shared/ui/Button/ActionButtons';
import styles from './QASettingPage.module.scss';

const cx = classNames.bind(styles);

//TODO LLMSetting, VectorDBSetting에 관한 설정api호출을 여기서 해서 각 세팅컴포넌트에 props로 주입하도록.
//TODO ActionButtons에 폼 필드에 따른 업데이트 로직을 모두 넣어야함
const SettingPage = () => {
    const { slug } = useParams();
    if (!slug) {
        return <div>워크스페이스를 찾을 수 없습니다.</div>;
    }
    return (
        <div className={cx('container')}>
            <header>설정</header>
            <section className={cx('wrapper')}>
                <div className={cx('content')}>
                    <h3>Q&A LLM 설정</h3>
                    <main>
                        <QASetting.LLMSetting />
                    </main>
                </div>

                <div className={cx('content')}>
                    <h3>벡터 데이터베이스</h3>

                    <main>
                        <QASetting.VectorDBSetting workspaceSlug={slug} />
                    </main>
                </div>
            </section>
            <ActionButtons className={cx('btn')} primaryLabel={'설정 업데이트'} />
        </div>
    );
};

export default SettingPage;
