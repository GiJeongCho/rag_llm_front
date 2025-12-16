import { Fieldset } from '@headlessui/react';
import classNames from 'classnames/bind';
import CustomListbox from '~/shared/ui/FormField/CustomListbox';
import CustomNumberStepper from '~/shared/ui/FormField/CustomNumberStepper';
import styles from './UserVectorSearchSetting.module.scss';
import { VECTOR_SEARCH_MODE_OPTIONS } from './hooks/useSettingSelector';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

type UserVectorSearchSettingProps = {
    workspaceSlug: string;
    vectorSearchMode: string;
    setVectorSearchMode: (value: string) => void;
    similarityThreshold: number;
    setSimilarityThreshold: (value: number) => void;
    topN: number;
    setTopN: (value: number) => void;
    vectorCount: number;
};

const UserVectorSearchSetting = ({
    workspaceSlug,
    vectorSearchMode,
    setVectorSearchMode,
    similarityThreshold,
    setSimilarityThreshold,
    topN,
    setTopN,
    vectorCount,
}: UserVectorSearchSettingProps) => {
    const { tx } = useI18n();
    return (
        <Fieldset className={cx('group')}>
            <div className={cx('row')}>
                <div className={cx('row-item')}>
                    <label>{tx('벡터 데이터베이스 식별자', 'Vector database identifier')}</label>
                    <p>{workspaceSlug}</p>
                </div>
                <div className={cx('row-item')}>
                    <label>{tx('벡터 수', 'Vector count')}</label>
                    <p>{vectorCount}</p>
                </div>
            </div>
            <CustomListbox
                name="vectorSearchMode"
                label={tx('선호하는 검색', 'Search strategy')}
                options={VECTOR_SEARCH_MODE_OPTIONS}
                description={tx(
                    '이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다.',
                    'This option provides the fastest performance, but may return less relevant results and increase the risk of hallucinations.'
                )}
                layout="column"
                value={vectorSearchMode}
                onChange={setVectorSearchMode}
                labelWeight="normal"
            />
            <CustomNumberStepper
                name="topN"
                label={tx('최대 컨텍스트 수', 'Maximum context size')}
                description={tx(
                    '이는 가장 빠른 성능을 제공하지만, 가장 관련성 높은 결과를 반환하지 않아 모델의 환각 현상을 초래할 수 있습니다. (권장 값 : 4)',
                    'The maximum number of context chunks to include. A higher value may improve relevance but can impact performance. (Recommended: 4)'
                )}
                value={topN}
                onChange={setTopN}
                min={2}
                max={10}
                step={1}
                layout="column"
            />
            {vectorSearchMode !== 'hybrid' && (
                <CustomNumberStepper
                    name="similarityThreshold"
                    label={tx('문서 유사도 임계값', 'Document similarity threshold')}
                    description={tx(
                        '채팅과 연관된 소스로 간주되기 위해 요구되는 최소 유사도 점수입니다. 숫자가 높을수록 해당 소스가 채팅 내용과 더 유사해야 합니다.',
                        'The minimum similarity score required for a document to be considered relevant to the conversation. Higher values require stronger relevance.'
                    )}
                    value={similarityThreshold}
                    onChange={setSimilarityThreshold}
                    min={0.25}
                    max={1.0}
                    step={0.05}
                    layout="column"
                    decimalPlaces={2}
                    valueDescriptions={{
                        0.25: tx('매우 낮음 (거의 모든 문서 포함)', 'Very low (includes almost all documents)'),
                        0.5: tx('중간 (적당히 관련된 문서)', 'Medium (moderately relevant documents)'),
                        0.75: tx('높음 (매우 관련된 문서만)', 'High (only highly relevant documents)'),
                        1.0: tx('최대 (거의 동일한 문서만)', 'Maximum (nearly identical documents only)'),
                    }}
                />
            )}
        </Fieldset>
    );
};

export default UserVectorSearchSetting;
