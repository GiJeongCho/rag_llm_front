/* 파일 드래그앤드롭 컴포넌트 
 <Dropzone
  onFiles={processFiles}
  multiple={true}
  activeClassName={cx("drag_active")}
/>
 */
import { type ReactNode, useMemo } from "react";
import classNames from "classnames/bind";
import { type Accept, useDropzone } from "react-dropzone";
import styles from "./Dropzone.module.scss";

const cx = classNames.bind(styles);

type DropzoneRenderState = {
  isDragActive: boolean;
  open: () => void;
};

type DropzoneProps = {
  onFiles: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  activeClassName?: string;
  children?: (state: DropzoneRenderState) => ReactNode; // 커스텀 UI
};

const Dropzone = ({
  onFiles,
  accept,
  multiple = true,
  disabled = false,
  className,
  activeClassName,
  children,
}: DropzoneProps) => {
  const dz = useDropzone({
    multiple,
    accept,
    disabled,
    onDropAccepted: (files) => {
      onFiles(files);
    },
    noClick: true, // 컨테이너 클릭으로 open 제어
  });

  let rootClassName = cx("dropzone_root");
  if (className) {
    rootClassName = `${rootClassName} ${className}`;
  }
  if (dz.isDragActive && activeClassName) {
    rootClassName = `${rootClassName} ${activeClassName}`;
  }

  let content: ReactNode = (
    <div className={cx("dropzone")}>
      <div className={cx("default_inner")}>
        <div className={cx("icon_container")}>
          <span className={cx("icon", "upload_cloud")} />
        </div>

        <div className={cx("default_title")}>
          Click to upload or drag and drop
        </div>
        <div className={cx("default_sub")}>
          supports text files, csvs, spreadsheets, audio files, and more
        </div>
      </div>
    </div>
  );
  if (typeof children === "function") {
    content = children({ isDragActive: dz.isDragActive, open: dz.open });
  }

  // 클릭 시 파일 선택창 오픈
  const rootProps = useMemo(() => {
    return dz.getRootProps({
      className: rootClassName,
      onClick: (e) => {
        e.preventDefault();
        dz.open();
      },
    });
  }, [dz, rootClassName]);

  return (
    <div {...rootProps}>
      <input {...dz.getInputProps({ className: cx("file_input") })} />
      {content}
    </div>
  );
};

export default Dropzone;
