import React, { useState } from 'react';
import styles from './VectorSettings.module.scss';
import classNames from 'classnames/bind';
import type { VectorSettingsBodyType } from '~/api/api';
import Modal from '~/shared/ui/Modal/Modal';
import useI18n from '~/shared/hooks/useI18n';
import { useEmbeddingModelsQuery } from '../hook/useEmbeddingModelsQuery';

const cx = classNames.bind(styles);

interface VectorSettingsProps {
    embeddingModel: string;
    onEmbeddingModelChange: (model: string) => void;
    searchType: NonNullable<VectorSettingsBodyType['searchType']>;
    onSearchTypeChange: (type: NonNullable<VectorSettingsBodyType['searchType']>) => void;
    chunkSize: number;
    onChunkSizeChange: (size: number) => void;
    overlap: number;
    onOverlapChange: (overlap: number) => void;
    onSaveSettings: () => void;
    isSettingsLoading: boolean;
    settingsError?: Error | null;
}

const VectorSettings: React.FC<VectorSettingsProps> = ({
    embeddingModel,
    onEmbeddingModelChange,
    searchType,
    onSearchTypeChange,
    chunkSize,
    onChunkSizeChange,
    overlap,
    onOverlapChange,
    onSaveSettings,
    isSettingsLoading,
    settingsError,
}) => {
    const { tx } = useI18n();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const getSaveLabel = () => {
        if (isSettingsLoading) return tx('저장 중...', 'Saving...');
        return tx('설정 저장', 'Save settings');
    };

    const openConfirm = () => {
        if (isSettingsLoading) return;
        setConfirmOpen(true);
    };

    const handleConfirm = () => {
        setConfirmOpen(false);
        onSaveSettings();
    };

    const handleCancel = () => {
        setConfirmOpen(false);
    };

    const { data: modelList, isLoading: isModelsLoading, isError: isModelsError } = useEmbeddingModelsQuery();

    let modelOptions: React.ReactNode = null;
    if (isModelsLoading) {
        modelOptions = <option disabled>{tx('목록 불러오는 중...', 'Loading models...')}</option>;
    } else {
        if (isModelsError) {
            modelOptions = <option disabled>{tx('목록을 불러오지 못했습니다', 'Failed to load list')}</option>;
        } else {
            const items = Array.isArray(modelList) ? modelList : [];
            if (items.length === 0) {
                modelOptions = <option disabled>{tx('사용 가능한 모델 없음', 'No models available')}</option>;
            } else {
                modelOptions = items.map(name => (
                    <option key={name} value={name}>
                        {name}
                    </option>
                ));
            }
        }
    }

    return (
        <section className={cx('settingsSection')}>
            <h2 className={cx('sectionTitle')}>{tx('설정 업데이트', 'Update settings')}</h2>

            <div className={cx('settingGroup')}>
                <label className={cx('label', 'embeddingLabel')}>{tx('임베딩 모델:', 'Embedding model:')}&nbsp; </label>
                <select value={embeddingModel} onChange={e => onEmbeddingModelChange(e.target.value)} className={cx('select', 'wide')}>
                    {modelOptions}
                </select>
            </div>
            <div className={cx('settingsGrid')}>
                <div className={cx('settingGroup')}>
                    <label className={cx('label')}>{tx('검색 방식:', 'Search method:')}&nbsp; </label>
                    <select
                        value={searchType ?? 'hybrid'}
                        onChange={e => onSearchTypeChange(e.target.value as any)}
                        className={cx('select', 'medium')}>
                        <option value="hybrid">hybrid</option>
                        <option value="semantic">semantic</option>
                        <option value="bm25">bm25</option>
                    </select>
                </div>

                <div className={cx('settingGroup')}>
                    <label className={cx('label')}>chunkSize:&nbsp; </label>
                    <input
                        type="number"
                        min={128}
                        value={chunkSize}
                        onChange={e => onChunkSizeChange(Number(e.target.value))}
                        className={cx('input', 'small')}
                    />
                </div>

                <div className={cx('settingGroup')}>
                    <label className={cx('label')}>overlap:&nbsp;</label>
                    <input
                        type="number"
                        min={64}
                        value={overlap}
                        onChange={e => onOverlapChange(Number(e.target.value))}
                        className={cx('input', 'small')}
                    />
                </div>
            </div>
            <div className={cx('buttonGroup')}>
                <button onClick={openConfirm} disabled={isSettingsLoading} className={cx('saveButton')}>
                    {getSaveLabel()}
                </button>
            </div>
            {settingsError && <p className={cx('error')}>{tx('에러', 'Error')}: {settingsError.message}</p>}

            <Modal
                isOpen={confirmOpen}
                onClose={handleCancel}
                title={tx('Milvus 초기화 확인', 'Confirm Milvus reset')}
                subtitle={tx('컬렉션의 기존 데이터가 모두 삭제됩니다.', 'All existing data in the collection will be deleted.')}
                size="sm">
                <p style={{ marginBottom: 16 }}>{tx('이 작업은 되돌릴 수 없습니다. 계속 진행하시겠습니까?', 'This action cannot be undone. Continue?')}</p>
                <div className={cx('buttonGroup')}>
                    <button onClick={handleCancel} className={cx('modalSaveButton')} style={{ background: '#e4e4e4ff', color: '#000' }}>
                        {tx('취소', 'Cancel')}
                    </button>
                    <button onClick={handleConfirm} className={cx('modalSaveButton')}>
                        {tx('확인', 'Confirm')}
                    </button>
                </div>
            </Modal>
        </section>
    );
};

export default VectorSettings;
