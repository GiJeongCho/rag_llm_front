import classNames from 'classnames/bind';
import { useState } from 'react';
import { useLocation } from 'react-router';
import type { WorkspaceListItemType } from '~/api/api';
import NewThreadItem from './QAWorkspaceItem/QAThread/NewThreadItem';
import ThreadItem from './QAWorkspaceItem/QAThread/ThreadItem';
import QAWorkspaceItem from './QAWorkspaceItem/QAWorkspaceItem';
import styles from './SidebarQAList.module.scss';

const cx = classNames.bind(styles);

type QAListProps = {
    workspaces: WorkspaceListItemType[];
    isCollapsed?: boolean;
    search: string | null;
};

const SidebarQAList = ({ workspaces, isCollapsed = false, search }: QAListProps) => {
    const location = useLocation();
    const [selectedWorkspaceSlug, setSelectedWorkspaceSlug] = useState<string | null>(null);
    const filteredWorkspaces = workspaces?.filter(workspace => {
        if (!search) return true;
        if (workspace.name.toLowerCase().includes(search.toLowerCase())) return true;
        if (workspace.threads?.some(thread => thread.name.toLowerCase().includes(search.toLowerCase()))) return true;
        return false;
    });

    return (
        <>
            <div className={cx({ workspace_list: true, collapsed: isCollapsed })}>
                {filteredWorkspaces?.map(workspace => {
                    const isActive = location.pathname.includes(`/workspace/${workspace.slug}/`);
                    const isOpen = isActive || selectedWorkspaceSlug === workspace.slug;

                    return (
                        <div key={workspace.slug} className={cx({ collapsed: isCollapsed })}>
                            <QAWorkspaceItem
                                workspace={workspace}
                                isActive={isActive || isOpen}
                                isCollapsed={isCollapsed}
                                onWorkspaceClick={() =>
                                    setSelectedWorkspaceSlug(workspace.slug === selectedWorkspaceSlug ? null : workspace.slug)
                                }
                            />

                            {isOpen && (
                                <div className={cx('threads')}>
                                    {workspace.threads?.map(thread => (
                                        <ThreadItem key={thread.id} workspaceSlug={workspace.slug} thread={thread} />
                                    ))}
                                    <NewThreadItem workspaceSlug={workspace.slug} />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </>
    );
};

export default SidebarQAList;
