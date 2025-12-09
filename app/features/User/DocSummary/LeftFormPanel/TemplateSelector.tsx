import { Fieldset } from '@headlessui/react';
import classNames from 'classnames/bind';
import type { RoutersPromptTemplateDocGenTemplatesTemplateListItemType } from '~/api/api';
import styles from './LeftFormPanel.module.scss';
import useI18n from '~/shared/hooks/useI18n';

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
    const { tx } = useI18n();
    const taskNameMap: Record<string, string> = {
        report: tx('보고서', 'Report'),
        meeting: tx('회의록', 'Meeting minutes'),
        business_trip: tx('출장 보고서', 'Business trip report'),
    };

    return taskNameMap[englishName] || englishName;
};

// TemplateSelector 수정
class TemplateSelector {
    static Component = ({ selectedTask = '회의록', onTaskChange, templates, className }: TemplateSelectorProps) => {
        const tasks = templates?.map(template => template.name) || ['커스텀 프롬프트', '회의록'];
        
        const { tx } = useI18n();

        return (
            <Fieldset className={cx('group', className)}>
                <legend className={cx('group_title')}>{tx('양식 선택', 'Select template')}</legend>
                <ul className={cx('pill_nav')} role="tablist">
                    {tasks.map(task => (
                        <li key={task} className={cx('pill_item')}>
                            <button type="button" className={cx('pill_btn', { active: selectedTask === task })} onClick={() => onTaskChange?.(task || '')}>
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
