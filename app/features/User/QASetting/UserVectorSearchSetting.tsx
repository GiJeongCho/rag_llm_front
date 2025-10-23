import classNames from 'classnames/bind';
import { Fieldset } from 'node_modules/@headlessui/react/dist/components/fieldset/fieldset';
import type { WorkspaceDetailResponseType } from '~/api/api';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import styles from './UserVectorSearchSetting.module.scss';

const cx = classNames.bind(styles);

const UserVectorSearchSetting = ({ workspaceSlug, workspaceData }: { workspaceSlug: string; workspaceData: WorkspaceDetailResponseType | undefined }) => {
    return (
        <Fieldset className={cx('group')}>
            <div className={cx('row')}>
                <div className={cx('row-item')}>
                    <label>벡터 데이터베이스 식별자</label>
                    <p>{workspaceSlug}</p>
                </div>
                <div className={cx('row-item')}>
                    <label>벡터 수</label>
                    <p>{workspaceData?.vectorCount || 0}</p>
                </div>
            </div>
            <CustomInput
                name="선호하는 검색(영어로바꾸셈)"
                label="선호하는 검색"
                description={'이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다.'}
                layout="column"
                value={workspaceData?.vectorSearchMode || ''}
            />
            <CustomInput
                name="최대 컨텍스트 스니펫(영어로바꾸셈)"
                label="최대 컨텍스트 스니펫"
                description={
                    <>
                        이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다.
                        <br />
                        권장 값 : 4
                    </>
                }
                type={'number'}
                layout="column"
                value={workspaceData?.topN || 0}
            />
            <CustomInput
                name="문서 유사도 임계값(영어로바꾸셈)"
                label="문서 유사도 임계값"
                description={'채팅과 연관된 소스로 간주되기 위해 요구되는 최소 유사도 점수입니다. 숫자가 높을수록 해당 소스가 채팅 내용과 더 유사해야 합니다.'}
                placeholder={'중간 (유사도 점수 ≥ .50)'}
                layout="column"
                value={workspaceData?.similarityThreshold || 0}
            />

            <button className={cx('custom-btn')}>벡터 데이터 베이스 초기화</button>
        </Fieldset>
    );
};
export default UserVectorSearchSetting;
