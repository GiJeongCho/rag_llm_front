import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions, Description, Field, Label } from '@headlessui/react';
import classNames from 'classnames/bind';
import { useCallback, useMemo, type KeyboardEvent } from 'react';
import styles from './CustomNumberStepper.module.scss';

const cx = classNames.bind(styles);

type CustomNumberStepperProps = {
    name: string;
    label?: string;
    description?: string;
    value: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    layout?: 'row' | 'column';
    // 특정 값에 대한 설명 표시
    valueDescriptions?: Record<number, string>;
    // 소수점 자릿수 (표시용)
    decimalPlaces?: number;
};

const CustomNumberStepper = ({
    name,
    label,
    description,
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    layout = 'row',
    valueDescriptions,
    decimalPlaces = step < 1 ? 1 : 0,
}: CustomNumberStepperProps) => {
    // 1. min, max, step을 기반으로 선택 가능한 옵션 목록 생성
    const options = useMemo(() => {
        const opts: number[] = [];
        // 부동 소수점 오차 방지를 위해 toFixed 후 Number로 변환
        // 안전 장치: step이 0 이하이면 무한 루프 방지
        const safeStep = step <= 0 ? 1 : step;
        
        for (let i = min; i <= max; i += safeStep) {
            // 정밀도 보정을 위해 약간의 여유를 두고 비교 (부동소수점 오차 해결)
            if (i > max + 0.000001) break;
            opts.push(Number(i.toFixed(decimalPlaces)));
        }
        return opts;
    }, [min, max, step, decimalPlaces]);

    const handleIncrement = () => {
        if (disabled) return;
        const newValue = Math.min(value + step, max);
        onChange?.(Number(newValue.toFixed(decimalPlaces)));
    };

    const handleDecrement = () => {
        if (disabled) return;
        const newValue = Math.max(value - step, min);
        onChange?.(Number(newValue.toFixed(decimalPlaces)));
    };

    // Combobox onChange 핸들러
    const handleComboboxChange = (newValue: number | null) => {
        if (disabled || newValue === null) return;
        onChange?.(newValue);
    };

    // 키보드 이벤트: 화살표로 값 변경 (Combobox가 닫혀있을 때도 동작하도록 보조)
    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;

        // Headless UI Combobox는 열려있을 때 ArrowUp/Down을 리스트 네비게이션에 사용함.
        // 여기서는 리스트가 닫혀있을 때도 값을 바꾸고 싶다면 추가 처리가 필요하지만,
        // ComboboxInput에 focus가 있으면 Headless UI가 기본적으로 리스트를 열지 않고도 값을 바꿀 수 있거나
        // 리스트를 열어버릴 수 있음.
        // 사용자의 요구사항: "키보드 화살표로도 선택이 움직이도록" -> Combobox 기본 동작이 이를 지원함.
        // 다만 닫힌 상태에서 바로 값을 바꾸는 동작(Native input처럼)을 원한다면 아래 로직 추가.
        
        // 여기서는 Headless UI의 기본 동작을 존중하되, 닫혀있는 상태에서 위/아래 키를 누르면
        // 다음/이전 값으로 변경하는 로직을 추가합니다.
        
        // 주의: Headless UI ComboboxInput에서 화살표 키는 기본적으로 메뉴를 열거나 네비게이션함.
        // e.preventDefault()를 하면 메뉴 열림을 막고 값만 바꿀 수 있음.
        
        if (e.key === 'ArrowUp') {
            // 커스텀 동작: 값 증가
            // 메뉴가 열려있지 않을 때만 직접 처리하고 싶다면 상태 확인이 필요하나,
            // Headless UI의 open 상태를 밖에서 알기 어려우므로(render prop 안쓰면),
            // 단순하게 처리:
            // e.preventDefault(); 
            // handleIncrement();
            // 하지만 이렇게 하면 메뉴 내 이동이 안될 수 있음.
            
            // 절충안: 메뉴 내 이동을 우선시하고, 별도 처리는 하지 않음.
            // Headless UI Combobox는 화살표 키로 옵션 이동 후 Enter로 선택하는 방식임.
            // 만약 "Native Number Input"처럼 화살표 누르자마자 값이 바뀌길 원한다면 e.preventDefault() 필수.
            
            // 사용자의 "선택이 움직이도록"이라는 말은 메뉴 내에서의 이동을 의미할 가능성이 큼.
            // 따라서 기본 동작 유지.
        }
    };

    // 중앙 정렬 로직: 선택된 옵션에 ref를 연결하여 화면에 그려질 때 중앙으로 스크롤
    const scrollIntoViewRef = useCallback((node: HTMLDivElement | null) => {
        if (node) {
            // setTimeout을 주어 렌더링 후 확실하게 스크롤되도록 함
            // requestAnimationFrame을 중첩하여 DOM 렌더링 및 레이아웃 계산 후 실행 보장
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    node.scrollIntoView({ block: 'center', behavior: 'smooth' });
                });
            });
        }
    }, []);

    const currentDescription = valueDescriptions?.[value];

    return (
        <Field className={cx('field', layout)} disabled={disabled}>
            {label && (
                <Label className={cx('field_label')} htmlFor={name}>
                    {label}
                </Label>
            )}
            {description && <Description className={cx('field_description')}>{description}</Description>}

            <Combobox value={value} onChange={handleComboboxChange} disabled={disabled}>
                {({ open }) => (
                    <div className={cx('stepper_container')} data-headlessui-state={open ? 'open' : ''}>
                        {/* ComboboxButton으로 감싸서 인풋 영역 클릭 시 드롭다운 오픈 */}
                        <ComboboxButton as="div" className={cx('stepper_input_container')}>
                            <ComboboxInput
                            id={name}
                            className={cx('stepper_input')}
                            displayValue={(val: number) => val?.toFixed(decimalPlaces)}
                            onChange={(event) => {
                                // readOnly라 호출되지 않겠지만 타입 정의상 추가
                            }}
                            onKeyDown={handleKeyDown}
                            readOnly // 모바일 키보드 방지 및 선택 전용
                        />
                        {currentDescription && <div className={cx('value_description')}>{currentDescription}</div>}
                    </ComboboxButton>

                    <ComboboxOptions className={cx('options_panel')}>
                        {options.map((option) => (
                            <ComboboxOption
                                key={option}
                                value={option}
                                className={({ focus }) => cx('option_item', { active: focus, selected: option === value })}
                            >
                                {/* Headless UI render prop: selected 여부 확인 */}
                                {({ selected, focus }) => (
                                    <div 
                                        ref={selected || focus ? scrollIntoViewRef : null} 
                                        style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}
                                    >
                                        <span>{option.toFixed(decimalPlaces)}</span>
                                        {valueDescriptions?.[option] && (
                                            <span className={cx('value_description')}>{valueDescriptions[option]}</span>
                                        )}
                                    </div>
                                )}
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>

                    <div className={cx('stepper_buttons')}>
                        <button
                            type="button"
                            className={cx('stepper_button', 'up')}
                            onClick={(e) => {
                                e.stopPropagation(); // 드롭다운 열림 방지
                                handleIncrement();
                            }}
                            disabled={disabled || value >= max}
                            aria-label="증가">
                            <img src="/icon-up.svg" alt="증가" />
                        </button>
                        <button
                            type="button"
                            className={cx('stepper_button', 'down')}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDecrement();
                            }}
                            disabled={disabled || value <= min}
                            aria-label="감소">
                            <img src="/icon-down.svg" alt="감소" />
                        </button>
                    </div>
                </div>
                )}
            </Combobox>
        </Field>
    );
};

export default CustomNumberStepper;
