import { Fieldset } from '@headlessui/react';
import classNames from 'classnames/bind';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomListbox from '~/shared/ui/FormField/CustomListbox';
import CustomNumberStepper from '~/shared/ui/FormField/CustomNumberStepper';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import styles from './UserLLMSetting.module.scss';
import { LLM_PROVIDER_OPTIONS } from './hooks/useSettingSelector';
import useI18n from '~/shared/hooks/useI18n';
import ApiKeyInput from './ApiKeyInput';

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
    openaiApiKey: string;
    setOpenaiApiKey: (value: string) => void;
    anthropicApiKey: string;
    setAnthropicApiKey: (value: string) => void;
    geminiApiKey: string;
    setGeminiApiKey: (value: string) => void;
    onApiKeyValidChange?: (isValid: boolean) => void;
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
    openaiApiKey,
    setOpenaiApiKey,
    anthropicApiKey,
    setAnthropicApiKey,
    geminiApiKey,
    setGeminiApiKey,
    onApiKeyValidChange
}: UserLLMSettingProps) => {
    const { tx } = useI18n();
    return (
        <Fieldset className={cx('group')}>
            <CustomListbox
                name="provider"
                label={tx('워크스페이스 LLM 제공자', 'Workspace LLM provider')}
                description={tx('이 워크스페이스에서 사용할 특정 LLM 제공자와 모델입니다.', 'Select the LLM provider and model to be used in this workspace.')}
                options={LLM_PROVIDER_OPTIONS}
                value={provider}
                onChange={setProvider}
                layout="column"
            />
            {provider === 'openai' && (
                <ApiKeyInput
                    provider="openai"
                    value={openaiApiKey}
                    onChange={setOpenaiApiKey}
                    label="OpenAI API Key"
                    placeholder="sk-..."
                    onValidChange={onApiKeyValidChange}
                />
            )}
            {provider === 'anthropic' && (
                <ApiKeyInput
                    provider="anthropic"
                    value={anthropicApiKey}
                    onChange={setAnthropicApiKey}
                    label="Anthropic API Key"
                    placeholder="sk-ant-..."
                    onValidChange={onApiKeyValidChange}
                />
            )}
            {provider === 'gemini' && (
                <ApiKeyInput
                    provider="gemini"
                    value={geminiApiKey}
                    onChange={setGeminiApiKey}
                    label="Gemini API Key"
                    placeholder="Enter key..."
                    onValidChange={onApiKeyValidChange}
                />
            )}
            <CustomNumberStepper
                name="chatHistory"
                label={tx('채팅 기록', 'Chat history')}
                description={tx(
                    '응답의 단기 메모리에 포함될 이전 채팅의 수입니다. 추천 20개, 45개 이상은 메시지 크기에 따라 채팅 실패가 발생할 수 있습니다.',
                    'The number of previous messages to include in the short-term memory for responses. 20 is recommended. More than 45 may cause failures depending on message size.'
                )}
                value={chatHistory}
                onChange={setChatHistory}
                min={0}
                max={30}
                step={1}
                layout="column"
            />
            <CustomTextArea name="systemPrompt"  label={tx('시스템 프롬프트', 'System prompt')} value={systemPrompt} onChange={setSystemPrompt} />
            <CustomInput
                name="queryRefusalResponse"
                label={tx('쿼리 모드 거부 응답 메시지', 'Query mode fallback response')}
                description={tx(
                    '쿼리 모드에서 응답에 사용할 수 있는 컨텍스트를 찾을 수 없을 때 거부 응답 내용을 작성합니다.',
                    'Define the response shown when no relevant context is found in query mode.'
                )}
                layout="column"
                value={queryRefusalResponse}
                onChange={setQueryRefusalResponse}
            />
            <CustomNumberStepper
                name="temperature"
                label={tx('LLM 온도', 'LLM temperature')}
                description={tx(
                    '이 설정은 LLM 응답이 얼마나 "창의적"일지를 제어합니다. 숫자가 높을수록 창의적입니다. 일부 모델에서는 너무 높게 설정하면 일관성 없는 응답이 나올 수 있습니다. 대부분의 LLM은 유효한 값의 다양한 허용 범위를 가지고 있습니다.',
                    'Controls how creative the LLM responses are. Higher values produce more creative outputs. Setting this too high may result in inconsistent responses, depending on the model.'
                )}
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
