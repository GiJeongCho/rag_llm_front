import classNames from 'classnames/bind';
import type { JSX } from 'react';
import type { RoutersCommonsDocGenTemplatesTemplateListItemType } from '~/api/api';
import CustomInput from '~/shared/ui/FormField/CustomInput';
import CustomTextArea from '~/shared/ui/FormField/CustomTextArea';
import Duration from '~/shared/ui/FormField/Duration';
import styles from './LeftFormPanel.module.scss';

const cx = classNames.bind(styles);

type TemplateVariablesProps = {
    template?: RoutersCommonsDocGenTemplatesTemplateListItemType;
    variableValues: Record<string, string>;
    onVariableChange: (key: string, value: string) => void;
    className?: string;
};

const TemplateVariables = ({ template, variableValues, onVariableChange, className }: TemplateVariablesProps) => {
    if (!template?.variables) return null;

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

        if (variable.type === 'textarea' || variable.type === 'multiline') {
            return (
                <CustomTextArea
                    key={variable.key}
                    label={variable.key || ''}
                    placeholder={variable.description || ''}
                    value={variableValues[variable.key] || ''}
                    onChange={value => onVariableChange(variable.key!, value)}
                />
            );
        }

        return (
            <CustomInput
                key={variable.key}
                name={variable.key}
                variableType={variable.type}
                label={variable.key || ''}
                placeholder={variable.description || ''}
                defaultValue={variableValues[variable.key] || ''}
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
