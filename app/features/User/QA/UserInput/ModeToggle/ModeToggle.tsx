import classNames from 'classnames/bind';
import { useCallback } from 'react';
import styles from './ModeToggle.module.scss';

const cx = classNames.bind(styles);

type ModeToggleProps = {
	isRag: boolean;
	onChange: (isRag: boolean) => void;
	disabled?: boolean;
	className?: string;
};

const ModeToggle = ({ isRag, onChange, disabled, className }: ModeToggleProps) => {
	const handleLLM = useCallback(() => {
		if (disabled) return;
		onChange(false);
	}, [disabled, onChange]);

	const handleRAG = useCallback(() => {
		if (disabled) return;
		onChange(true);
	}, [disabled, onChange]);

	const onKeyLLM = useCallback(
		(e: React.KeyboardEvent<HTMLDivElement>) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				handleLLM();
			}
		},
		[handleLLM],
	);

	const onKeyRAG = useCallback(
		(e: React.KeyboardEvent<HTMLDivElement>) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				handleRAG();
			}
		},
		[handleRAG],
	);

	return (
		<div
			className={cx('mode_toggle', className, { disabled, rag: isRag, llm: !isRag })}
			role="switch"
			aria-checked={isRag}
			aria-label={isRag ? 'RAG 모드' : 'LLM 모드'}>
			<div className={cx('track')}>
				<div className={cx('thumb')} />
				<div
					className={cx('segment', 'left')}
					role="button"
					tabIndex={0}
					aria-label="LLM 모드"
					onClick={handleLLM}
					onKeyDown={onKeyLLM}>
					<img className={cx('icon')} src="/LLMicon.png" alt="" />
				</div>
				<div
					className={cx('segment', 'right')}
					role="button"
					tabIndex={0}
					aria-label="RAG 모드"
					onClick={handleRAG}
					onKeyDown={onKeyRAG}>
					<img className={cx('icon')} src="/RAGicon.png" alt="" />
				</div>
			</div>
		</div>
	);
};

export default ModeToggle;


