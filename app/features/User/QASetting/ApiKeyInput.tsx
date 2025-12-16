import { Input } from '@headlessui/react'; // Headless UI Input 사용
import { CheckCircleIcon, EyeIcon, EyeSlashIcon, XCircleIcon } from '@heroicons/react/20/solid'; // 아이콘 경로 수정
import classNames from 'classnames/bind';
import { useState } from 'react';
import api from '~/api';
import styles from './ApiKeyInput.module.scss';

const cx = classNames.bind(styles);

type ApiKeyInputProps = {
    provider: 'openai' | 'anthropic' | 'gemini';
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
};

const ApiKeyInput = ({ provider, value, onChange, label, placeholder }: ApiKeyInputProps) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isValid, setIsValid] = useState<boolean | null>(null);
    const [isValidating, setIsValidating] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleValidate = async () => {
        if (!value.trim()) {
            setIsValid(null);
            setErrorMessage(null);
            return;
        }

        setIsValidating(true);
        setErrorMessage(null);

        try {
            const res = await api.v1.checkApiKeyV1WorkspaceCheckApiKeyPost({
                apiKey: value,
                provider: provider,
            });

            if (res.data?.valid) {
                setIsValid(true);
            } else {
                setIsValid(false);
                setErrorMessage(res.data?.reason || 'Invalid API Key');
            }
        } catch (error) {
            setIsValid(false);
            setErrorMessage('Validation failed');
            console.error(error);
        } finally {
            setIsValidating(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleValidate();
        }
    };

    return (
        <div className={cx('api_key_input_wrap')}>
            {label && <label className={cx('label')}>{label}</label>}
            <div className={cx('input_container')}>
                <Input
                    type={isVisible ? 'text' : 'password'}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={handleValidate}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className={cx('input', { valid: isValid === true, invalid: isValid === false })}
                />
                <button
                    type="button"
                    className={cx('toggle_btn')}
                    onClick={() => setIsVisible(!isVisible)}
                    aria-label={isVisible ? 'Hide API Key' : 'Show API Key'}
                >
                    {isVisible ? <EyeSlashIcon className={cx('icon')} /> : <EyeIcon className={cx('icon')} />}
                </button>
                
                {isValidating && <span className={cx('status_icon', 'loading')}>...</span>}
            </div>

            <div className={cx('validation_message')}>
                {isValid === true && (
                    <span className={cx('success')}>
                        <CheckCircleIcon className={cx('icon_sm')} /> Valid Key
                    </span>
                )}
                {isValid === false && (
                    <span className={cx('error')}>
                        <XCircleIcon className={cx('icon_sm')} /> {errorMessage}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ApiKeyInput;