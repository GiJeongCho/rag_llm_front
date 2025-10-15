/* 파일 드래그앤드롭 컴포넌트 
 <Dropzone
  onFiles={processFiles}
  multiple={true}
  activeClassName={cx("drag_active")}
/>
 */
import classNames from 'classnames/bind';
import { type ReactNode, useMemo } from 'react';
import { type Accept, useDropzone } from 'react-dropzone';
import styles from './Dropzone.module.scss';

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
    subText?: string;
};

const Dropzone = ({
    onFiles,
    accept,
    multiple = true,
    disabled = false,
    className,
    activeClassName,
    children,
    subText = 'supports text files, csvs, spreadsheets, audio files, and more',
}: DropzoneProps) => {
    const dz = useDropzone({
        multiple,
        accept,
        disabled,
        onDropAccepted: files => {
            onFiles(files);
        },
        noClick: true, // 컨테이너 클릭으로 open 제어
    });

    let rootClassName = cx('dropzone_root');
    if (className) {
        rootClassName = `${rootClassName} ${className}`;
    }
    if (dz.isDragActive && activeClassName) {
        rootClassName = `${rootClassName} ${activeClassName}`;
    }
    if (disabled) {
        rootClassName = `${rootClassName} ${cx('disabled')}`;
    }

    let content: ReactNode = (
        <div className={cx('dropzone')}>
            <div className={cx('default_inner')}>
                <div className={cx('icon_container')}>
                    <span className={cx('icon', 'upload_cloud')} />
                </div>

                <div className={cx('dropzone_title')}>Click to upload or drag and drop</div>
                <div className={cx('dropzone_sub')}>{subText}</div>
            </div>
        </div>
    );
    if (typeof children === 'function') {
        content = children({ isDragActive: dz.isDragActive, open: dz.open });
    }

    // 클릭 시 파일 선택창 오픈
    const rootProps = useMemo(() => {
        return dz.getRootProps({
            className: rootClassName,
            onClick: e => {
                e.preventDefault();
                if (disabled) return;
                dz.open();
            },
        });
    }, [dz, rootClassName, disabled]);

    return (
        <div {...rootProps} aria-disabled={disabled}>
            <input {...dz.getInputProps({ className: cx('file_input') })} />
            {content}
        </div>
    );
};

export default Dropzone;

/* 사용법 예시
1) 기본 사용
<Dropzone onFiles={(files) => console.log(files)} multiple={true} activeClassName={cx("drag_active")} />

2) 확장자 제한
<Dropzone onFiles={handleFiles} accept={{ "image/*": [], "application/pdf": [] }} />

3) 단일 파일
<Dropzone onFiles={handleFile} multiple={false} />

4) 커스텀 UI
<Dropzone onFiles={handleFiles}>
  {({ isDragActive, open }) => (
    <div className={isDragActive ? cx("dropzone", "drag_active") : cx("dropzone")}>
      <button type="button" onClick={open}>파일 선택</button>
      <p>{isDragActive ? "여기로 드롭하세요..." : "클릭 또는 드래그 앤 드롭"}</p>
    </div>
  )}
</Dropzone>

5) 비활성화
<Dropzone onFiles={handleFiles} disabled={true} />

6) 스타일 커스터마이즈
<Dropzone onFiles={handleFiles} className={cx("my_dropzone")} activeClassName={cx("drag_active")} />
*/
