import classNames from 'classnames/bind';
import { Fieldset } from 'node_modules/@headlessui/react/dist/components/fieldset/fieldset';
import { useEffect, useState } from 'react';
import type { WorkspaceDetailResponseType } from '~/api/api';
import CustomListbox from '~/shared/ui/FormField/CustomListbox';
import CustomNumberStepper from '~/shared/ui/FormField/CustomNumberStepper';
import styles from './UserVectorSearchSetting.module.scss';
import { VECTOR_SEARCH_MODE_OPTIONS, useVectorSearchMode } from './hooks/useSettingSelector';

const cx = classNames.bind(styles);

const UserVectorSearchSetting = ({ workspaceSlug, workspaceData }: { workspaceSlug: string; workspaceData: WorkspaceDetailResponseType | undefined }) => {
    const [vectorSearchMode, setVectorSearchMode] = useVectorSearchMode(workspaceData?.vectorSearchMode || 'similarity');
    const [similarityThreshold, setSimilarityThreshold] = useState<number>(0.25);
    const [topN, setTopN] = useState<number>(4);

    // workspaceData 로드 시 동기화
    useEffect(() => {
        if (workspaceData?.similarityThreshold !== undefined) {
            setSimilarityThreshold(workspaceData.similarityThreshold || 0);
        }
        if (workspaceData?.topN !== undefined) {
            setTopN(workspaceData.topN || 0);
        }
    }, [workspaceData?.similarityThreshold, workspaceData?.topN]);

    return (
        <Fieldset className={cx('group')}>
            <div className={cx('row')}>
                <div className={cx('row-item')}>
                    <label>벡터 데이터베이스 식별자</label>
                    <p>{workspaceSlug}</p>
                </div>
                <div className={cx('row-item')}>
                    <label>벡터 수</label>
                    <p>{workspaceData?.vectorCount || 0}</p>
                </div>
            </div>
            <CustomListbox
                name="vectorSearchMode"
                label="선호하는 검색"
                options={VECTOR_SEARCH_MODE_OPTIONS}
                description={'이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다.'}
                layout="column"
                value={vectorSearchMode}
                onChange={setVectorSearchMode}
                labelWeight="normal"
            />
            <CustomNumberStepper
                name="topN"
                label="최대 컨텍스트 수"
                description={'이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다. (권장 값 : 4)'}
                value={topN}
                onChange={setTopN}
                min={2}
                max={10}
                step={1}
                layout="column"
            />
            <CustomNumberStepper
                name="similarityThreshold"
                label="문서 유사도 임계값"
                description={'채팅과 연관된 소스로 간주되기 위해 요구되는 최소 유사도 점수입니다. 숫자가 높을수록 해당 소스가 채팅 내용과 더 유사해야 합니다.'}
                value={similarityThreshold}
                onChange={setSimilarityThreshold}
                min={0.25}
                max={1.0}
                step={0.05}
                layout="column"
                decimalPlaces={2}
                valueDescriptions={{
                    0.25: '매우 낮음 (거의 모든 문서 포함)',
                    0.5: '중간 (적당히 관련된 문서)',
                    0.75: '높음 (매우 관련된 문서만)',
                    1.0: '최대 (거의 동일한 문서만)',
                }}
            />
        </Fieldset>
    );
};
export default UserVectorSearchSetting;
