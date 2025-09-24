import { Fieldset } from '@headlessui/react';
import classNames from 'classnames/bind';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import styles from './QASetting.module.scss';

const cx = classNames.bind(styles);

//TODO 단순 마크업을 위해 모든걸 인풋으로 만듬, select 등으로 수정 필요
const LLMSetting = () => {
    return (
        <Fieldset className={cx('group')}>
            <CustomInput
                name="워크 스페이스 LLM 제공자~(영어로바꾸셈)"
                description={'이 워크스페이스에서 사용할 특정 LLM 제공자와 모델입니다. 기본적으로 시스템 LLM 제공자와 설정을 사용합니다.'}
                label={'워크 스페이스 LLM 제공자'}
                layout="column"
            />
            <CustomInput
                name="채팅 모드(영어로바꾸셈)"
                label={'채팅 모드'}
                placeholder={'채팅'}
                description={'채팅 문서 내용을 찾습니다. 그리고 LLM의 일반 지식을 같이 사용하여 답변을 제공합니다.'}
                layout="column"
            />
            <CustomInput
                name="채팅 기록(영어로바꾸셈)"
                label="채팅 기록"
                description={
                    '응답의 단기 메모리에 포함될 이전 채팅의 수입니다.추천 20개 45개 이상은 메시지 크기에 따라 채팅 실패가 발생할 수 있습니다.'
                }
                layout="column"
            />

            <CustomInput
                name="쿼리 모드 거부 응답 메시지(영어로바꾸셈)"
                label="쿼리 모드 거부 응답 메시지"
                description={'쿼리 모드에서 응답에 사용할 수 있는 컨텍스트를 찾을 수 없을 때 거부 응답 내용을 작성합니다.'}
                placeholder={'There is no relevant information in this workspace to answer your query.'}
                layout="column"
            />

            <CustomInput
                name="LLM 온도(영어로바꾸셈)"
                label="LLM 온도"
                description={
                    '이 설정은 LLM 응답이 얼마나 "창의적"일지를 제어합니다. 숫자가 높을수록 창의적입니다. 일부 모델에서는 너무 높게 설정하면 일관성 없는 응답이 나올 수 있습니다. 대부분의 LLM은 유효한 값의 다양한 허용 범위를 가지고 있습니다.'
                }
                type={'number'}
                layout="column"
            />
        </Fieldset>
    );
};

const VectorDBSetting = ({ workspaceSlug }: { workspaceSlug: string }) => {
    return (
        <Fieldset className={cx('group')}>
            <div className={cx('row')}>
                <div className={cx('row-item')}>
                    <label>벡터 데이터베이스 식별자</label>
                    <p>{workspaceSlug}</p>
                </div>
                <div className={cx('row-item')}>
                    <label>벡터 수</label>
                    <p>0</p>
                </div>
            </div>
            <CustomInput
                name="선호하는 검색(영어로바꾸셈)"
                label="선호하는 검색"
                description={
                    '이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다.'
                }
                layout="column"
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
                defaultValue={4}
                layout="column"
            />
            <CustomInput
                name="문서 유사도 임계값(영어로바꾸셈)"
                label="문서 유사도 임계값"
                description={
                    '채팅과 연관된 소스로 간주되기 위해 요구되는 최소 유사도 점수입니다. 숫자가 높을수록 해당 소스가 채팅 내용과 더 유사해야 합니다.'
                }
                placeholder={'중간 (유사도 점수 ≥ .50)'}
                layout="column"
            />

            <button className={cx('custom-btn')}>벡터 데이터 베이스 초기화</button>
        </Fieldset>
    );
};

const Setting = {
    LLMSetting,
    VectorDBSetting,
};

export default Setting;
