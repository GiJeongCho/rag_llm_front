import classNames from 'classnames/bind';
import type { JSX } from 'react';
import type { RoutersPromptTemplateDocGenTemplatesTemplateListItemType } from '~/api/api';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import Duration from '~/shared/ui/FormField/Duration';
import styles from './LeftFormPanel.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type TemplateVariablesProps = {
    template?: RoutersPromptTemplateDocGenTemplatesTemplateListItemType;
    exampleValues: Record<string, string>;
    onVariableChange: (key: string, value: string) => void;
    className?: string;
};

const TemplateVariables = ({ template, exampleValues, onVariableChange, className }: TemplateVariablesProps) => {
    const { tx } = useI18n();
    if (!template?.variables) return null;

    const translateLabel = (key?: string) => {
        const k = String(key || '');
        if (k === '담당자') return tx('담당자', 'Owner');
        if (k === '보고제목' || k === '보고 제목' || k === '제목') return tx('보고제목', 'Report title');
        if (k === '성과 요약' || k === '성과요약') return tx('성과 요약', 'Achievements summary');
        if (k === '요청 사항' || k === '요청사항') return tx('요청 사항', 'Requests');
        if (k === '결재자') return tx('결재자', 'Approver');
        if (k === '회의명' || k === '희의명') return tx('회의명', 'Meeting title');
        if (k === '회의 일시') return tx('회의 일시', 'Meeting date/time');
        if (k === '참석자') return tx('참석자', 'Participants');
        if (k === '출장 제목') return tx('출장 제목', 'Trip title');
        if (k === '일정 기간') return tx('일정 기간', 'Duration');
        return k;
    };

    const translatePlaceholder = (key?: string, original?: string) => {
        const k = String(key || '');
        if (k === '담당자') return tx(original || '담당자 이름을 입력하세요.', 'Enter assignee');
        if (k === '보고제목' || k === '보고 제목' || k === '제목') return tx(original || '보고 제목을 입력하세요.', 'Enter report title');
        if (k === '성과 요약' || k === '성과요약') return tx(original || '성과 요약을 입력하세요.', 'Summarize achievements');
        if (k === '요청 사항' || k === '요청사항') return tx(original || '요청 사항을 입력하세요.', 'Enter requests');
        if (k === '결재자') return tx(original || '결재자 이름을 입력하세요.', 'Enter approver');
        if (k === '회의명' || k === '희의명') return tx(original || '회의명을 입력하세요.', 'Enter meeting title');
        if (k === '회의 일시') return tx(original || '예: 2025-01-15 14:00', 'YYYY-MM-DD HH:MM');
        if (k === '참석자') return tx(original || '참석자 이름을 입력하세요.', 'Enter participants');
        if (k === '출장 제목') return tx(original || '출장 제목을 입력하세요.', 'Enter trip title');
        if (k === '일정 기간') return tx(original || 'YYYY-MM-DD ~ YYYY-MM-DD', 'YYYY-MM-DD ~ YYYY-MM-DD');
        return original || '';
    };

    const renderVariableField = (
        variables: typeof template.variables,
        index: number,
        processedIndexes: Set<number>
    ): JSX.Element | null => {
        const variable = variables[index];
        if (processedIndexes.has(index) || !variable.key) return null;

        // 시작일/종료일 패턴 체크
        const isStartDate = variable.type === 'start_date';
        const nextVar = variables[index + 1];
        const isEndDate = nextVar && nextVar.type === 'end_date';

        if (isStartDate && isEndDate) {
            processedIndexes.add(index);
            processedIndexes.add(index + 1);
            return <Duration key={`${variable.key}-${nextVar.key}`} onChange={value => onVariableChange(variable.key!, value)} />;
        }

        processedIndexes.add(index);

        if (variable.type === 'textarea') {
            return (
                <CustomTextArea
                    key={variable.key}
                    name={variable.key}
                    label={translateLabel(variable.key) || ''}
                    placeholder={translatePlaceholder(variable.key, exampleValues[variable.key])}
                    onChange={value => onVariableChange(variable.key!, value)}
                />
            );
        }

        return (
            <CustomInput
                key={variable.key}
                name={variable.key}
                variableType={variable.type}
                label={translateLabel(variable.key) || ''}
                placeholder={translatePlaceholder(variable.key, exampleValues[variable.key])}
                onChange={value => onVariableChange(variable.key!, value)}
                layout="row"
            />
        );
    };

    const processedIndexes = new Set<number>();
    const elements: JSX.Element[] = [];

    template.variables.forEach((_, index) => {
        const element = renderVariableField(template.variables!, index, processedIndexes);
        if (element) {
            elements.push(element);
        }
    });

    return <div className={cx('row', 'cols2', className)}>{elements}</div>;
};

export default TemplateVariables;
