import classNames from 'classnames/bind';
import { debounce } from 'lodash-es'; // 이 줄 추가
import { useCallback, useState, type ChangeEvent } from 'react';
import { useLocation } from 'react-router';
import useNewWorkspaceMutation from '~/shared/ui/Sidebar/UserSidebar/hooks/useNewWorkspaceMutation';
import { useWorkspacesQAQuery } from '~/shared/ui/Sidebar/UserSidebar/hooks/useWorkspacesQuery';
import NewWorkspaceModal from '~/shared/ui/Sidebar/UserSidebar/SidebarQAList/NewQAModal/NewQAModal';
import SidebarDocGen from './SidebarDocGen/SidebarDocGen';
import QAList from './SidebarQAList/SidebarQAList';
import SidebarSummary from './SidebarSummary/SidebarSummary';
import styles from './UserSidebar.module.scss';

const cx = classNames.bind(styles);

type UserSidebarProps = {
    isOpen: boolean;
};

const UserSidebar = ({ isOpen }: UserSidebarProps) => {
    const location = useLocation();

    const { data: workspacesQA } = useWorkspacesQAQuery();
    const createWorkspaceMutation = useNewWorkspaceMutation('qa');
    const createWorkspaceMutationDocGen = useNewWorkspaceMutation('doc_gen');
    const createWorkspaceMutationSummary = useNewWorkspaceMutation('summary');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [search, setSearch] = useState<string | null>(null);

    const handleCreateQA = (name: string) => {
        createWorkspaceMutation.mutate(name, {
            onSuccess: response => {
                console.log('워크스페이스 생성 성공:', response);
                setIsModalOpen(false);
            },
            onError: error => {
                console.error('워크스페이스 생성 실패:', error);
            },
        });
    };
    const handleCreateDocGen = () => {
        createWorkspaceMutationDocGen.mutate('auto-doc-gen', {
            onSuccess: response => {
                console.log('Doc Generation 워크스페이스 생성 성공:', response);
            },
            onError: error => {
                console.error('Doc Generation 워크스페이스 생성 실패:', error);
            },
        });
    };
    const handleCreateSummary = () => {
        createWorkspaceMutationSummary.mutate('auto-summary', {
            onSuccess: response => {
                console.log('Summary 워크스페이스 생성 성공:', response);
            },
            onError: error => {
                console.error('Summary 워크스페이스 생성 실패:', error);
            },
        });
    };
    const isSummaryActive = location.pathname.includes('/summary');
    const isDocGenActive = location.pathname.includes('/doc-gen');

    const handleSearch = useCallback(
        debounce((e: ChangeEvent<HTMLInputElement>) => {
            setSearch(e.target.value);
        }, 300),
        [setSearch]
    );

    return (
        <>
            <div className={cx('user_search', { collapsed: !isOpen })}>
                <input className={cx('input_primary')} placeholder="Search" name="search" onChange={handleSearch} />
                <button className={cx('btn_primary_border')} onClick={() => setIsModalOpen(true)}>
                    <img src="/side-plus.png" alt="+" width={16} height={16} />
                    New workspaces
                </button>
                <NewWorkspaceModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleCreateQA}
                    size="md"
                    isLoading={createWorkspaceMutation.isPending}
                />
            </div>

            <nav className={cx('user_workspaces')}>
                {workspacesQA && <QAList workspaces={workspacesQA} isCollapsed={!isOpen} search={search} />}
            </nav>

            <nav className={cx('user_nav')}>
                <SidebarSummary
                    isCollapsed={!isOpen}
                    isActive={isSummaryActive}
                    onClick={handleCreateSummary}
                    disabled={createWorkspaceMutation.isPending}
                />
                <SidebarDocGen
                    isCollapsed={!isOpen}
                    isActive={isDocGenActive}
                    onClick={handleCreateDocGen}
                    disabled={createWorkspaceMutation.isPending}
                />
            </nav>
        </>
    );
};

export default UserSidebar;
