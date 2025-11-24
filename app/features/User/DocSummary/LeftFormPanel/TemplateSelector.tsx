import { Fieldset } from '@headlessui/react';
import classNames from 'classnames/bind';
import type { RoutersPromptTemplateDocGenTemplatesTemplateListItemType } from '~/api/api';
import styles from './LeftFormPanel.module.scss';

const cx = classNames.bind(styles);

// 1. 프롬프트 템플릿 선택 컴포넌트
type TemplateSelectorProps = {
    selectedTask?: string;
    onTaskChange?: (task: string) => void;
    templates?: RoutersPromptTemplateDocGenTemplatesTemplateListItemType[];
    className?: string;
};

// 템플릿 이름을 한글로 변환하는 매핑 함수
const getKoreanTaskName = (englishName: string): string => {
    const taskNameMap: Record<string, string> = {
        report: '보고서',
        meeting: '회의록',
        business_trip: '출장 보고서',
    };

    return taskNameMap[englishName] || englishName;
};

// TemplateSelector 수정
class TemplateSelector {
    static Component = ({ selectedTask = '회의록', onTaskChange, templates, className }: TemplateSelectorProps) => {
        const tasks = templates?.map(template => template.name) || ['커스텀 프롬프트', '회의록'];

        return (
            <Fieldset className={cx('group', className)}>
                <legend className={cx('group_title')}>양식 선택</legend>
                <ul className={cx('pill_nav')} role="tablist">
                    {tasks.map(task => (
                        <li key={task} className={cx('pill_item')}>
                            <button
                                type="button"
                                className={cx('pill_btn', { active: selectedTask === task })}
                                onClick={() => onTaskChange?.(task || '')}>
                                {getKoreanTaskName(task || '')}
                            </button>
                        </li>
                    ))}
                </ul>
            </Fieldset>
        );
    };
}

export { TemplateSelector };
