import type { WorkspaceListItemType } from "~/shared/api/api";
import classNames from "classnames/bind";
import styles from './WorkspacesContent.module.scss'
import navRectangle from "~/../public/nav-rectangle.svg";
import { Link } from "react-router";

const cx = classNames.bind(styles);

type WorkspacesContentProps = {
    workspaces: WorkspaceListItemType[];
    isCollapsed?: boolean;
}

const WorkspacesContent = ({ workspaces, isCollapsed = false }: WorkspacesContentProps) => {
    return (
        <div className={cx({
            workspace_list: true,
            collapsed: isCollapsed
        })}>
            {workspaces?.map((workspace) => (
                <div key={workspace.slug}>
                    <Link
                        to={`/workspace/${workspace.slug}`}
                        className={cx('workspace_item')}
                        title={workspace.name}
                    >
                        <img src={navRectangle} alt="" width={12} />
                        <span className={cx('label_wrap')}>
                            <span className={cx('label')}>{workspace.name}</span>
                        </span>
                    </Link>
                    {workspace.threads?.map((thread) => (
                        <div key={thread.id} className={cx('thread_item')}>
                            {thread.name}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
};

export default WorkspacesContent;