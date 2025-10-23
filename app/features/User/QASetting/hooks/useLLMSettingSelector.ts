import { useState } from 'react';
import type { ListboxOptionType } from '~/shared/ui/FormField/CustomListbox';

//LLM Provider Options
type LLMProviderOption = {
    value: string;
    label: string;
    description: string;
    iconUrl?: string;
};
export const LLM_PROVIDER_OPTIONS: LLMProviderOption[] = [
    {
        value: 'huggingface',
        label: 'HuggingFace',
        description: 'huggingface local model',
        iconUrl: '/llm-hf.svg',
    },
    {
        value: 'openai',
        label: 'OpenAI',
        description: 'GPT-4, GPT-3.5-turbo',
        iconUrl: '/llm-openai.png',
    },
    {
        value: 'anthropic',
        label: 'Anthropic',
        description: 'Claude 3.5 Sonnet',
        iconUrl: '/llm-claude.png',
    },
    // GEMINI, OLLAMA 등 추가 가능성
];
export const useLLMProvider = (initialValue: string = 'huggingface') => {
    return useState(initialValue);
};

//Temperature Options
export const TEMPERATURE_OPTIONS: ListboxOptionType<number>[] = [
    { value: 0.0, label: '0.0' },
    { value: 0.1, label: '0.1' },
    { value: 0.2, label: '0.2' },
    { value: 0.3, label: '0.3' },
    { value: 0.4, label: '0.4' },
    { value: 0.5, label: '0.5' },
    { value: 0.6, label: '0.6' },
    { value: 0.7, label: '0.7' },
    { value: 0.8, label: '0.8' },
    { value: 0.9, label: '0.9' },
    { value: 1.0, label: '1.0' },
];
export const useTemperature = (initialValue: number = 0.3) => {
    return useState(initialValue);
};

export const CHAT_HISTORY_OPTIONS: ListboxOptionType<number>[] = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
    { value: 20, label: '20' },
    { value: 25, label: '25' },
    { value: 30, label: '30' },
    { value: 35, label: '35' },
    { value: 40, label: '40' },
    { value: 45, label: '45' },
    { value: 50, label: '50' },
];
export const useChatHistory = (initialValue: number = 20) => {
    return useState(initialValue);
};
