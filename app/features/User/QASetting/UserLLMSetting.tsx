import { Fieldset } from '@headlessui/react';
import classNames from 'classnames/bind';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomListbox from '~/shared/ui/FormField/CustomListbox';
import CustomNumberStepper from '~/shared/ui/FormField/CustomNumberStepper';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import styles from './UserLLMSetting.module.scss';
import { LLM_PROVIDER_OPTIONS } from './hooks/useSettingSelector';

const cx = classNames.bind(styles);

type UserLLMSettingProps = {
    provider: string;
    setProvider: (value: string) => void;
    temperature: number;
    setTemperature: (value: number) => void;
    chatHistory: number;
    setChatHistory: (value: number) => void;
    systemPrompt: string;
    setSystemPrompt: (value: string) => void;
    queryRefusalResponse: string;
    setQueryRefusalResponse: (value: string) => void;
};

const UserLLMSetting = ({
    provider,
    setProvider,
    temperature,
    setTemperature,
    chatHistory,
    setChatHistory,
    systemPrompt,
    setSystemPrompt,
    queryRefusalResponse,
    setQueryRefusalResponse,
}: UserLLMSettingProps) => {
    return (
        <Fieldset className={cx('group')}>
            <CustomListbox
                name="provider"
                label="워크 스페이스 LLM 제공자"
                description="이 워크스페이스에서 사용할 특정 LLM 제공자와 모델입니다."
                options={LLM_PROVIDER_OPTIONS}
                value={provider}
                onChange={setProvider}
                layout="column"
            />
            <CustomNumberStepper
                name="chatHistory"
                label="채팅 기록"
                description="응답의 단기 메모리에 포함될 이전 채팅의 수입니다. 추천 20개, 45개 이상은 메시지 크기에 따라 채팅 실패가 발생할 수 있습니다."
                value={chatHistory}
                onChange={setChatHistory}
                min={0}
                max={30}
                step={1}
                layout="column"
            />
            <CustomTextArea name="systemPrompt" label="시스템 프롬프트" value={systemPrompt} onChange={setSystemPrompt} />
            <CustomInput
                name="queryRefusalResponse"
                label="쿼리 모드 거부 응답 메시지"
                description={'쿼리 모드에서 응답에 사용할 수 있는 컨텍스트를 찾을 수 없을 때 거부 응답 내용을 작성합니다.'}
                layout="column"
                value={queryRefusalResponse}
                onChange={setQueryRefusalResponse}
            />
            <CustomNumberStepper
                name="temperature"
                label="LLM 온도"
                description={
                    '이 설정은 LLM 응답이 얼마나 "창의적"일지를 제어합니다. 숫자가 높을수록 창의적입니다. 일부 모델에서는 너무 높게 설정하면 일관성 없는 응답이 나올 수 있습니다. 대부분의 LLM은 유효한 값의 다양한 허용 범위를 가지고 있습니다.'
                }
                value={temperature}
                onChange={setTemperature}
                min={0.0}
                max={1.0}
                step={0.1}
                layout="column"
                decimalPlaces={1}
            />
        </Fieldset>
    );
};

export default UserLLMSetting;
