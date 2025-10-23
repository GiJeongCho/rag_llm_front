import { useState } from 'react';

export type LLMProviderOption = {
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

const useLLMProvider = (initialValue: string = 'huggingface') => {
    return useState(initialValue);
};

export default useLLMProvider;
