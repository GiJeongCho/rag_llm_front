import { useState, useRef, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import classNames from "classnames/bind";
import styles from "./Dropdown.module.scss";

const cx = classNames.bind(styles);

type DropdownRenderProps = {
  close: () => void;
};

type DropdownChildren = ReactNode | ((props: DropdownRenderProps) => ReactNode);

type DropdownProps = {
  trigger: ReactNode; // 클릭할 요소 (버튼, 아이콘 등)
  children: DropdownChildren; // 드롭다운 메뉴 내용
  position?:
    | "bottom-left"
    | "bottom-right"
    | "top-left"
    | "top-right"
    | "right";
  className?: string;
  usePortal?: boolean; // overflow 컨텍스트 밖으로 렌더링
};

const Dropdown = ({
  trigger,
  children,
  position = "bottom-right",
  className,
  usePortal = true,
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const [portalStyle, setPortalStyle] = useState<React.CSSProperties | null>(
    null
  );

  // 외부 클릭 시 드롭다운 닫기 (포털 내부 클릭은 제외)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedInsideWrapper = !!(
        wrapperRef.current && wrapperRef.current.contains(target)
      );
      const clickedInsidePortal = !!(
        menuContainerRef.current && menuContainerRef.current.contains(target)
      );
      if (clickedInsideWrapper || clickedInsidePortal) {
        return; // 메뉴 내부 클릭은 무시
      }
      if (isOpen) {
        // console.debug("Dropdown outside click -> close");
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // ESC 키로 닫기
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        // console.debug("Dropdown ESC -> close");
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // 포털 위치 계산
  const updatePortalPosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const margin = 8; // 공간 여유
    let top = rect.bottom + margin;
    let left = rect.left;

    if (position === "right") {
      top = rect.top;
      left = rect.right + margin;
    } else if (position === "bottom-right") {
      top = rect.bottom + margin;
      left = rect.right - 200; // 대략적 폭(최소폭 기준)
    } else if (position === "bottom-left") {
      top = rect.bottom + margin;
      left = rect.left;
    } else if (position === "top-right") {
      top = rect.top - margin; // 애니메이션 상 약간 위로 시작
      left = rect.right - 200;
    } else if (position === "top-left") {
      top = rect.top - margin;
      left = rect.left;
    }

    setPortalStyle({ position: "fixed", top, left, zIndex: 1000 });
  };

  useEffect(() => {
    if (!isOpen || !usePortal) return;
    updatePortalPosition();

    const handleScroll = () => updatePortalPosition();
    const handleResize = () => updatePortalPosition();

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen, usePortal, position]);

  const handleTriggerClick = (event: React.MouseEvent) => {
    event.stopPropagation(); // 부모 요소 클릭 이벤트 방지
    setIsOpen((v) => {
      const next = !v;
      // console.debug("Dropdown toggle", { next });
      return next;
    });
  };

  const positionClass = usePortal ? "portal" : position;

  let contentNode: ReactNode = children as ReactNode;
  if (typeof children === "function") {
    const render = children as (props: DropdownRenderProps) => ReactNode;
    contentNode = render({ close: () => setIsOpen(false) });
  }

  const menu = (
    <div className={cx("dropdown_menu", positionClass)}>
      <div className={cx("dropdown_content")}>{contentNode}</div>
    </div>
  );

  return (
    <div className={cx("dropdown", className)} ref={wrapperRef}>
      <div
        className={cx("dropdown_trigger")}
        onClick={handleTriggerClick}
        ref={triggerRef}
      >
        {trigger}
      </div>
      {isOpen &&
        (usePortal && portalStyle
          ? createPortal(
              <div style={portalStyle} ref={menuContainerRef}>
                {menu}
              </div>,
              document.body
            )
          : menu)}
    </div>
  );
};

export default Dropdown;

/* 사용법 예시

# 1) 기본 사용: 단순 메뉴 리스트 렌더
<Dropdown trigger={<button>메뉴</button>}>
  <button className="dropdown_item">항목 1</button>
  <button className="dropdown_item">항목 2</button>
</Dropdown>


# 2) Render Props 사용: 내부에서 드롭다운 닫기 제어(close)
<Dropdown trigger={<button>메뉴</button>}>
  {({ close }) => (
    <>
      <button className="dropdown_item" onClick={() => { close(); openModal(); }}>모달 열기</button>
      <button className="dropdown_item" onClick={() => { close(); doAction(); }}>액션</button>
    </>
  )}
</Dropdown>


# 3) 위치 지정: 오른쪽에 붙여 띄우기
<Dropdown trigger={<IconButton />} position="right">
  {({ close }) => <button onClick={close}>닫기</button>}
</Dropdown>


# 4) 포털 비활성화: 부모 컨텍스트 안에 렌더(스크롤/오버플로우 제약 필요할 때)
<Dropdown trigger={<button>메뉴</button>} usePortal={false}>
  <div>내용</div>
</Dropdown>

*/
