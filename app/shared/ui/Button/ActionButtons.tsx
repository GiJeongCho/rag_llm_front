// app/shared/ui/Button/ActionButtons.tsx
import classNames from 'classnames/bind';
import styles from './ActionButtons.module.scss';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type ActionButtonsProps = {
    primaryLabel: string;
    onPrimary?: () => void;
    primaryDisabled?: boolean;
    primaryLoading?: boolean;
    primaryLoadingLabel?: string;
    primaryType?: 'button' | 'submit';
    showCancel?: boolean;
    cancelLabel?: string;
    onCancel?: () => void;
    cancelDisabled?: boolean;
    className?: string;
    primaryAutoFocus?: boolean;
};

const ActionButtons = ({
    primaryLabel,
    onPrimary,
    primaryDisabled = false,
    primaryLoading = false,
    primaryLoadingLabel,
    primaryType = 'button',
    showCancel = true,
    cancelLabel,
    onCancel,
    cancelDisabled = false,
    className,
    primaryAutoFocus = false,
}: ActionButtonsProps) => {
    const { tx } = useI18n();

    const resolvedCancelLabel = cancelLabel ?? tx('취소', 'Cancel');

    const resolvedPrimaryLoadingLabel = primaryLoadingLabel ?? tx('{label} 중...', '{label}...').replace('{label}', primaryLabel);

    let primaryText = primaryLabel;

    if (primaryLoading) {
        primaryText = resolvedPrimaryLoadingLabel;
    }
    const shouldRenderCancel = !!onCancel && showCancel;

    return (
        <div className={cx('actions', className)}>
            <button type={primaryType} className={cx('btn_primary')} onClick={onPrimary} disabled={primaryDisabled} autoFocus={primaryAutoFocus}>
                {primaryText}
            </button>
            {shouldRenderCancel && (
                <button type="button" className={cx('btn_ghost')} onClick={onCancel} disabled={cancelDisabled}>
                    {resolvedCancelLabel}
                </button>
            )}
        </div>
    );
};

export default ActionButtons;

/* 사용 예시

// 1) 저장 버튼만 필요한 단순 확인/완료 액션 (취소 없이 진행)
//    - 예: 설정 저장, 상태 토글 저장, 간단한 확인/완료 동작
<ActionButtons
  primaryLabel="저장"
  onPrimary={handleSave}
  showCancel={false}
/>

// 2) 저장 + 취소 버튼이 모두 필요한 일반 확인/편집 액션
//    - 예: 편집 다이얼로그에서 변경사항 저장 또는 취소
<ActionButtons
  primaryLabel="저장"
  onPrimary={전송 및 창닫기 핸들러}
  onCancel={취소 핸들러}
  cancelLabel="취소" // 기본값 "취소", 필요시 변경 가능
/>

// 3) 폼 제출을 주요 버튼으로 사용하는 경우 (submit)
//    - 예: 생성/등록 폼 제출. 비활성화/로딩 상태 제어 포함
<ActionButtons
  primaryLabel="생성"
  onCancel={취소 핸들러}
  primaryDisabled={비활성화 조건}
  primaryLoading={로딩 조건}
  primaryType="submit" <- 제출 버튼 타입
/>

// 4) 취소 버튼 라벨을 변경해야 하는 경우
//    - 예: 삭제 확인 다이얼로그, 특별한 액션 등
<ActionButtons
  primaryLabel="삭제"
  onPrimary={삭제 핸들러}
  onCancel={취소 핸들러}
  cancelLabel="유지" // 기본 "취소" 대신 "유지" 사용
/>

*/
