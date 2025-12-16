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
    {
        value: 'gemini',
        label: 'Gemini',
        description: 'gemini3 pro',
        iconUrl: '/llm-gemini.png',
    },
    // GEMINI, OLLAMA 등 추가 가능성
];
export const useLLMProvider = (initialValue: string = 'huggingface') => {
    return useState(initialValue);
};

export const VECTOR_SEARCH_MODE_OPTIONS: ListboxOptionType<string>[] = [
    { value: 'hybrid', label: '하이브리드 검색' },
    { value: 'semantic', label: '유사도 검색' },
];

export const useVectorSearchMode = (initialValue: string = 'symentic') => {
    return useState(initialValue);
};
