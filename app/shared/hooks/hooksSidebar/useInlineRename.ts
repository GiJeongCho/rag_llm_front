// app/shared/hooks/useInlineRename.ts
import { useEffect, useRef, useState } from 'react';
import useRenameThreadMutation from './useRenameThreadMutation';
import useRenameWorkspaceMutation from './useUpdateWorkspaceMutation';

type EditingTarget =
    | { type: 'workspace'; workspaceSlug: string; currentName: string }
    | {
          type: 'thread';
          workspaceSlug: string;
          threadSlug: string;
          currentName: string;
      }
    | null;

const useInlineRename = () => {
    const [editing, setEditing] = useState<EditingTarget>(null);
    const [draftName, setDraftName] = useState('');
    const [originalName, setOriginalName] = useState('');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const inputRef = useRef<HTMLInputElement | null>(null);

    const renameWorkspaceMutation = useRenameWorkspaceMutation();
    const renameThreadMutation = useRenameThreadMutation();

    const isSubmitting = renameWorkspaceMutation.isPending || renameThreadMutation.isPending;
    const isEditing = !!editing;

    useEffect(() => {
        if (editing && inputRef.current) {
            inputRef.current.focus();
            const len = inputRef.current.value.length;
            inputRef.current.setSelectionRange(len, len);
        }
    }, [editing]);

    const isEditingWorkspace = (slug: string) => {
        return !!editing && editing.type === 'workspace' && editing.workspaceSlug === slug;
    };

    const isEditingThread = (workspaceSlug: string, threadSlug: string) => {
        return !!editing && editing.type === 'thread' && editing.workspaceSlug === workspaceSlug && editing.threadSlug === threadSlug;
    };

    const startWorkspaceRename = (workspaceSlug: string, currentName: string) => {
        setEditing({ type: 'workspace', workspaceSlug, currentName });
        setDraftName(currentName);
        setOriginalName(currentName);
    };

    const startThreadRename = (workspaceSlug: string, threadSlug: string, currentName: string) => {
        setEditing({ type: 'thread', workspaceSlug, threadSlug, currentName });
        setDraftName(currentName);
        setOriginalName(currentName);
    };

    const reset = () => {
        setEditing(null);
        setDraftName('');
        setOriginalName('');
    };

    const openConfirmIfChanged = () => {
        if (draftName.trim() !== originalName.trim()) {
            setIsConfirmOpen(true);
        } else {
            reset();
        }
    };

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDraftName(e.target.value);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            openConfirmIfChanged();
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            reset();
        }
    };

    const onBlur = () => {
        openConfirmIfChanged();
    };

    const confirm = () => {
        if (!editing) {
            setIsConfirmOpen(false);
            return;
        }
        const name = draftName.trim();

        if (editing.type === 'workspace') {
            renameWorkspaceMutation.mutate(
                { slug: editing.workspaceSlug, name },
                {
                    onSettled: () => {
                        setIsConfirmOpen(false);
                        reset();
                    },
                }
            );
            return;
        }

        if (editing.type === 'thread') {
            renameThreadMutation.mutate(
                {
                    workspaceSlug: editing.workspaceSlug,
                    threadSlug: editing.threadSlug,
                    name,
                },
                {
                    onSettled: () => {
                        setIsConfirmOpen(false);
                        reset();
                    },
                }
            );
        }
    };

    const cancel = () => {
        setIsConfirmOpen(false);
        reset();
    };

    return {
        // state
        isConfirmOpen,
        isSubmitting,
        isEditing,

        // refs
        inputRef,

        // guards
        isEditingWorkspace,
        isEditingThread,

        // actions
        startWorkspaceRename,
        startThreadRename,
        onChange,
        onKeyDown,
        onBlur,
        confirm,
        cancel,
    };
};

export default useInlineRename;
