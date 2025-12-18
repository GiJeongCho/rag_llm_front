import styles from './UserManagement.module.scss';
import classNames from 'classnames/bind';
import { useMemo, useState } from 'react';
import type { UserOutType, UserCreateInType } from '~/api/api';
import SearchForm from './SearchForm/SearchForm';
import Toolbar from './Toolbar/Toolbar';
import UsersTable from './UsersTable/UsersTable';
import LoadMore from './LoadMore/LoadMore';
import Modal from '~/shared/ui/Modal/Modal';
import { useBulkDeleteUsersMutation } from './hooks/useBulkDeleteUsersMutation';
import { useCreateUserMutation } from './hooks/useCreateUserMutation';
import { useCheckUsernameAvailability } from './hooks/useCheckUsernameAvailability';
import { useUpdateUserMutation } from './hooks/useUpdateUserMutation';
import { useAdminUsersListQuery } from './hooks/useAdminUsersListQuery';
import useI18n from '~/shared/hooks/useI18n';

const cx = classNames.bind(styles);

const DEFAULT_PAGE_SIZE = 20;

const UserManagement = () => {
    const { tx } = useI18n();
    const [filters, setFilters] = useState<{ department?: string; position?: string; q?: string } | undefined>();
    const [page, setPage] = useState<number>(1);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
    const [isWarningOpen, setIsWarningOpen] = useState<boolean>(false);
    const [retiredAtInput, setRetiredAtInput] = useState<string>('');
    const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
    const [createRole, setCreateRole] = useState<'user' | 'admin'>('user');
    const [createUsername, setCreateUsername] = useState<string>('');
    const [createName, setCreateName] = useState<string>('');
    const [createDept, setCreateDept] = useState<string>('');
    const [createPosition, setCreatePosition] = useState<string>('');
    const [createPassword, setCreatePassword] = useState<string>('');
    const [createPassword2, setCreatePassword2] = useState<string>('');
    const [createSecurityLevel, setCreateSecurityLevel] = useState<number>(1);
    const [usernameCheck, setUsernameCheck] = useState<'idle' | 'checking' | 'ok' | 'duplicated'>('idle');
    const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
    const [editUserId, setEditUserId] = useState<number | null>(null);
    const [isEditGuardOpen, setIsEditGuardOpen] = useState<boolean>(false);
    // 이름/부서 유효성
    const NAME_DEPT_REGEX = /^[A-Za-z가-힣 ]+$/;
    // 아이디/비밀번호 유효성
    const USERNAME_REGEX = /^[A-Za-z0-9]{6,20}$/; // 6~20자, 영문/숫자
    const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,20}$/; // 8~20자, 영문/숫자/특수 모두 포함, 공백 불가

    const [usernameError, setUsernameError] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [nameError, setNameError] = useState<string | null>(null);
    const [deptError, setDeptError] = useState<string | null>(null);

    const queryParams = useMemo(
        () => ({
            // 서버는 department/position을 "정확일치"로 처리하므로 부분일치는 클라이언트에서 필터링
            department: undefined,
            position: undefined,
            q: filters?.q || undefined,
            active_only: false,
            page,
            page_size: DEFAULT_PAGE_SIZE,
            sort: '-created_at',
        }),
        [filters?.q, page]
    );

    const { data, isLoading, isError } = useAdminUsersListQuery(queryParams);
    const bulkDelete = useBulkDeleteUsersMutation();
    const createUser = useCreateUserMutation();
    const checkUsername = useCheckUsernameAvailability();
    const updateUser = useUpdateUserMutation();

    const items = (data?.items ?? []) as UserOutType[];
    const displayItems: UserOutType[] = useMemo(() => {
        const dep = (filters?.department || '').trim().toLowerCase();
        const pos = (filters?.position || '').trim().toLowerCase();
        if (!dep && !pos) return items;
        return items.filter((u: UserOutType) => {
            const depOk = dep ? (u.department || '').toLowerCase().includes(dep) : true;
            const posOk = pos ? (u.position || '').toLowerCase().includes(pos) : true;
            return depOk && posOk;
        });
    }, [items, filters?.department, filters?.position]);
    const total = data?.total || 0;

    const allSelected = displayItems.length > 0 && displayItems.every(u => selectedIds.has(u.id));

    const handleSubmitSearch = (v: { department: string; position: string; q: string }) => {
        setFilters(v);
        setPage(1);
        setSelectedIds(new Set());
    };

    const handleToggleSelect = (id: number, checked: boolean) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (checked) next.add(id);
            else next.delete(id);
            return next;
        });
    };

    const handleSelectAll = (checked: boolean) => {
        if (!checked) {
            setSelectedIds(new Set());
            return;
        }
        const next = new Set(selectedIds);
        displayItems.forEach((u: UserOutType) => next.add(u.id));
        setSelectedIds(next);
    };

    const handleLoadMore = () => setPage(p => p + 1);

    const handleOpenDelete = () => {
        if (selectedIds.size === 0) return;
        const selectedUsers: UserOutType[] = items.filter((u: UserOutType) => selectedIds.has(u.id));
        const hasAlreadyRetired = selectedUsers.some((u: UserOutType) => Boolean(u.expires_at));
        if (hasAlreadyRetired) {
            setIsWarningOpen(true);
            return;
        }

        const now = new Date();
        const offset = now.getTimezoneOffset() * 60000;
        const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 16);
        setRetiredAtInput(localIso);

        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = async () => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) return;
        await bulkDelete.mutateAsync({ ids, retiredAt: retiredAtInput || undefined });
        setIsDeleteOpen(false);
        setRetiredAtInput('');
        setSelectedIds(new Set());
    };

    const handleOpenCreate = () => {
        // 선택된 사용자가 있어도 '추가'는 항상 빈 폼으로 시작
        resetCreateForm();
        setIsCreateOpen(true);
    };

    const resetCreateForm = () => {
        setCreateRole('user');
        setCreateUsername('');
        setCreateName('');
        setCreateDept('');
        setCreatePosition('');
        setCreatePassword('');
        setCreatePassword2('');
        setCreateSecurityLevel(1);
        setUsernameCheck('idle');
        setNameError(null);
        setDeptError(null);
        setUsernameError(null);
        setPasswordError(null);
    };

    const handleSubmitCreate = async () => {
        if (usernameError || passwordError) return;
        if (!createUsername || !createName || !createDept || !createPosition || !createPassword) return;
        if (usernameCheck === 'duplicated') return;
        if (createPassword !== createPassword2) return;
        const payload: UserCreateInType = {
            role: createRole,
            username: createUsername,
            name: createName,
            password: createPassword,
            department: createDept,
            position: createPosition,
            security_level: createSecurityLevel,
        };
        await createUser.mutateAsync(payload as any);
        setIsCreateOpen(false);
        resetCreateForm();
    };

    const handleOpenEdit = () => {
        if (selectedIds.size !== 1) {
            if (selectedIds.size > 1) {
                setIsEditGuardOpen(true);
            }
            return;
        }
        const id = Array.from(selectedIds)[0];
        const target = displayItems.find((u: UserOutType) => u.id === id) || items.find((u: UserOutType) => u.id === id);
        if (!target) return;
        setEditUserId(id);
        setCreateRole((target.role as 'user' | 'admin') || 'user');
        setCreateUsername(target.username);
        setCreateName(target.name);
        setCreateDept(target.department);
        setCreatePosition(target.position);
        setCreateSecurityLevel(target.security_level || 1);
        setCreatePassword('');
        setCreatePassword2('');
        setUsernameCheck('idle');
        setIsEditOpen(true);
    };

    const handleSubmitEdit = async () => {
        if (!editUserId) return;

        const current = displayItems.find((u: UserOutType) => u.id === editUserId) || items.find((u: UserOutType) => u.id === editUserId);

        const payload: any = {
            name: createName,
            department: createDept,
            position: createPosition,
            role: createRole,
            security_level: createSecurityLevel,
        };
        if (createPassword) payload.password = createPassword;

        if (current && 'expires_at' in current) {
            payload.expires_at = current.expires_at ?? null;
        }
        await updateUser.mutateAsync({ userId: editUserId, data: payload });
        setIsEditOpen(false);
        setSelectedIds(new Set());
        resetCreateForm();
    };

    return (
        <div className={cx('container')}>
            <h1 className={cx('title')}>{tx('사용자 관리', 'User Management')}</h1>

            <SearchForm onSubmit={handleSubmitSearch} />

            <div className={cx('spacer')} />

            <Toolbar
                selectedCount={selectedIds.size}
                allSelected={allSelected}
                onSelectAllChange={handleSelectAll}
                onDeleteSelected={handleOpenDelete}
                onAddUser={handleOpenCreate}
                onEditUser={handleOpenEdit}
            />

            <div className={cx('spacer_sm')} />

            {isLoading && (
                <div className={cx('status')} style={{ padding: 16 }}>
                    {tx('로딩 중...', 'Loading...')}
                </div>
            )}
            {isError && (
                <div className={cx('status')} style={{ padding: 16 }}>
                    {tx('목록을 불러오지 못했습니다.', 'Failed to load list.')}
                </div>
            )}

            {!isLoading && !isError && (
                <>
                    <UsersTable items={displayItems} selectedIds={selectedIds} onToggleSelect={handleToggleSelect} />
                    {/* <LoadMore page={page} total={total} pageSize={DEFAULT_PAGE_SIZE} onLoadMore={handleLoadMore} /> */}
                </>
            )}

            <Modal isOpen={isWarningOpen} onClose={() => setIsWarningOpen(false)} title={tx('이미 퇴사 처리된 사용자', 'Already retired users')}>
                <div style={{ padding: 12, fontSize: 16 }}>
                    {tx(
                        '이미 퇴사 처리된 사용자가 선택되어 있어요. 재직자만 선택한 뒤 다시 시도해 주세요.',
                        'You selected users who are already retired. Please select only active users and try again.'
                    )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('okBtn')} onClick={() => setIsWarningOpen(false)}>
                        {tx('확인', 'OK')}
                    </button>
                </div>
            </Modal>

            <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title={tx('퇴사 처리', 'Mark as retired')}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>{tx('퇴사일(미입력 시 서버 현재시각 적용):', 'Retired at (optional, server time if empty):')}</p>
                        <input
                            type="datetime-local"
                            value={retiredAtInput}
                            onChange={e => setRetiredAtInput(e.target.value)}
                            style={{ padding: 8 }}
                            className={cx('quitInput')}
                        />
                    </label>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                            onClick={handleConfirmDelete}
                            className={cx('quitBtn', 'okQuitBtn')}
                            style={{ padding: 8, height: '40px' }}
                            disabled={bulkDelete.isPending}>
                            {tx('퇴사 처리', 'Confirm')}
                        </button>
                        <button onClick={() => setIsDeleteOpen(false)} className={cx('quitBtn')} style={{ padding: 8, height: '40px' }}>
                            {tx('취소', 'Cancel')}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title={tx('사용자 추가', 'Add user')} size="md">
                <form
                    onSubmit={e => {
                        e.preventDefault(); // 페이지 새로고침 방지
                        handleSubmitCreate();
                    }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className={cx('userCreateModal')}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }} className={cx('userOrAdminBtn')}>
                            <button
                                onClick={() => setCreateRole('user')}
                                className={cx('status')}
                                style={{
                                    background: createRole === 'user' ? 'var(--color-primary)' : undefined,
                                    color: createRole === 'user' ? '#fff' : undefined,
                                }}>
                                {tx('사용자', 'User')}
                            </button>
                            <button
                                onClick={() => setCreateRole('admin')}
                                className={cx('status')}
                                style={{
                                    background: createRole === 'admin' ? 'var(--color-primary)' : undefined,
                                    color: createRole === 'admin' ? '#fff' : undefined,
                                }}>
                                {tx('관리자', 'Admin')}
                            </button>
                        </div>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>ID</p>
                            <div>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
                                    <input
                                        value={createUsername}
                                        className={cx('idInput')}
                                        onChange={e => {
                                            const v = e.target.value;
                                            setCreateUsername(v);
                                            setUsernameCheck('idle');
                                            if (!v) {
                                                setUsernameError(null);
                                                return;
                                            }
                                            if (USERNAME_REGEX.test(v)) {
                                                setUsernameError(null);
                                            } else {
                                                setUsernameError(tx('ID는 6~20자의 영문/숫자만 입력할 수 있습니다.', 'ID must be 6-20 letters/numbers.'));
                                            }
                                        }}
                                        placeholder={tx('아이디를 입력하세요.', 'Enter ID')}
                                        required
                                    />
                                    <button
                                        onClick={async () => {
                                            if (!createUsername) return;
                                            setUsernameCheck('checking');
                                            const result = await checkUsername.mutateAsync(createUsername);
                                            setUsernameCheck(result.exists ? 'duplicated' : 'ok');
                                        }}
                                        className={cx('status', 'idBtn')}
                                        style={{ padding: 6 }}
                                        disabled={!createUsername || checkUsername.isPending}>
                                        {tx('중복 확인', 'Check')}
                                    </button>
                                </div>
                                <p className={cx('desc')}>{tx('6자~20자의 영문 혹은 영문과 숫자를 조합', '6-20 alphanumeric characters')}</p>
                            </div>
                            {usernameCheck === 'ok' && <p style={{ color: '#2e7d32', fontSize: 12 }}>{tx('사용 가능한 아이디입니다.', 'Available ID')}</p>}
                            {usernameCheck === 'duplicated' && (
                                <p style={{ color: '#d32f2f', fontSize: 12 }}>{tx('이미 사용 중인 아이디입니다.', 'ID already in use')}</p>
                            )}
                            {usernameError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{usernameError}</small>}
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>이름</p>
                            <input
                                value={createName}
                                onChange={e => {
                                    const v = e.target.value;
                                    setCreateName(v);
                                    if (!v.trim()) {
                                        setNameError(null);
                                        return;
                                    }
                                    setNameError(
                                        NAME_DEPT_REGEX.test(v)
                                            ? null
                                            : tx('이름은 영문/한글(공백 포함)만 입력할 수 있습니다.', 'Name must be Korean/English letters and spaces only.')
                                    );
                                }}
                                placeholder={tx('이름을 입력하세요.', 'Enter name')}
                                required
                            />
                            {nameError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{nameError}</small>}
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>부서</p>
                            <input
                                value={createDept}
                                onChange={e => {
                                    const v = e.target.value;
                                    setCreateDept(v);
                                    if (!v.trim()) {
                                        setDeptError(null);
                                        return;
                                    }
                                    setDeptError(
                                        NAME_DEPT_REGEX.test(v)
                                            ? null
                                            : tx(
                                                  '부서는 영문/한글(공백 포함)만 입력할 수 있습니다.',
                                                  'Department must be Korean/English letters and spaces only.'
                                              )
                                    );
                                }}
                                placeholder={tx('부서를 입력하세요.', 'Enter department')}
                                required
                            />
                            {deptError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{deptError}</small>}
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>직급</p>
                            <input
                                value={createPosition}
                                onChange={e => setCreatePosition(e.target.value)}
                                placeholder={tx('직급을 입력하세요.', 'Enter position')}
                                required
                            />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>보안등급</p>
                            <select value={createSecurityLevel} onChange={e => setCreateSecurityLevel(Number(e.target.value))} required>
                                <option value={1}>1</option>
                                <option value={2}>2</option>
                                <option value={3}>3</option>
                            </select>
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>비밀번호</p>
                            <input
                                type="password"
                                value={createPassword}
                                onChange={e => {
                                    const v = e.target.value;
                                    setCreatePassword(v);
                                    if (!v) {
                                        setPasswordError(null);
                                        return;
                                    }
                                    if (PASSWORD_REGEX.test(v)) {
                                         setPasswordError(null);
                                    } else {
                                        setPasswordError(
                                            tx(
                                                '비밀번호는 8~20자, 영문/숫자/특수문자를 모두 포함해야 합니다(공백 제외).',
                                                'Password must be 8-20 chars and include letters, numbers, and special (no spaces).'
                                            )
                                        );
                                    }
                                }}
                                placeholder={tx('비밀번호를 입력하세요.', 'Enter password')}
                                required
                            />
                            <p className={cx('desc')}>
                                {tx('8자~20자의 영문/숫자/특수문자(공백제외)를 조합', '8-20 characters; letters/numbers/special, no spaces')}
                            </p>
                            {passwordError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{passwordError}</small>}
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <p>비밀번호 확인</p>
                            <input
                                type="password"
                                value={createPassword2}
                                onChange={e => setCreatePassword2(e.target.value)}
                                placeholder={tx('비밀번호 확인', 'Confirm password')}
                                required
                            />
                            {createPassword2.length > 0 &&
                                (createPassword === createPassword2 ? (
                                    <p style={{ color: '#249c2aff', fontSize: 12 }}>{tx('비밀번호가 일치합니다.', 'Passwords match.')}</p>
                                ) : (
                                    <p style={{ color: '#e21c1cff', fontSize: 12 }}>{tx('비밀번호가 일치하지 않습니다.', 'Passwords do not match.')}</p>
                                ))}
                        </label>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }} className={cx('okCancleBtn')}>
                            <button
                                onClick={handleSubmitCreate}
                                className={cx('status')}
                                style={{ padding: 8 }}
                                disabled={
                                    createUser.isPending ||
                                    usernameCheck === 'duplicated' ||
                                    !!nameError ||
                                    !!deptError ||
                                    !!usernameError ||
                                    !!passwordError ||
                                    createPassword !== createPassword2
                                }>
                                {tx('추가', 'Add')}
                            </button>
                            <button
                                onClick={() => {
                                    setIsCreateOpen(false);
                                    resetCreateForm();
                                }}
                                className={cx('status')}
                                style={{ padding: 8 }}>
                                {tx('취소', 'Cancel')}
                            </button>
                            {createUser.isError && (
                                <p style={{ color: '#d32f2f', fontSize: 12, marginTop: 8 }}>
                                    {tx('요청이 거부되었습니다. 입력값을 다시 확인해 주세요.', 'Request rejected. Please check inputs.')}
                                </p>
                            )}
                        </div>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isEditGuardOpen} onClose={() => setIsEditGuardOpen(false)} title={tx('변경 안내', 'Edit guidance')}>
                <div style={{ padding: 12 }}>
                    {tx('두 명 이상 선택되어 있습니다. 사용자 변경은 한 명씩만 가능합니다.', 'Multiple users selected. You can edit one user at a time.')}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('okBtn')} onClick={() => setIsEditGuardOpen(false)}>
                        {tx('확인', 'OK')}
                    </button>
                </div>
            </Modal>

            <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={tx('사용자 정보 변경', 'Edit user info')} size="md">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className={cx('userCreateModal')}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }} className={cx('userOrAdminBtn')}>
                        <button
                            onClick={() => setCreateRole('user')}
                            className={cx('status')}
                            style={{
                                background: createRole === 'user' ? 'var(--color-primary)' : undefined,
                                color: createRole === 'user' ? '#fff' : undefined,
                            }}>
                            {tx('사용자', 'User')}
                        </button>
                        <button
                            onClick={() => setCreateRole('admin')}
                            className={cx('status')}
                            style={{
                                background: createRole === 'admin' ? 'var(--color-primary)' : undefined,
                                color: createRole === 'admin' ? '#fff' : undefined,
                            }}>
                            {tx('관리자', 'Admin')}
                        </button>
                    </div>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>ID</p>
                        <div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
                                <input
                                    value={createUsername}
                                    className={cx('idInput')}
                                    onChange={e => setCreateUsername(e.target.value)}
                                    placeholder={tx('아이디', 'ID')}
                                    disabled
                                />
                                <button className={cx('status', 'idBtn')} style={{ padding: 6 }} disabled>
                                    {tx('중복 확인', 'Check')}
                                </button>
                            </div>
                            <p className={cx('desc')}>{tx('아이디는 변경할 수 없습니다.', 'ID cannot be changed.')}</p>
                        </div>
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>이름</p>
                        <input
                            value={createName}
                            onChange={e => {
                                const v = e.target.value;
                                setCreateName(v);
                                if (!v.trim()) {
                                    setNameError(null);
                                    return;
                                }
                                setNameError(
                                    NAME_DEPT_REGEX.test(v)
                                        ? null
                                        : tx('이름은 영문/한글(공백 포함)만 입력할 수 있습니다.', 'Name must be Korean/English letters and spaces only.')
                                );
                            }}
                            placeholder={tx('이름을 입력하세요.', 'Enter name')}
                        />
                        {nameError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{nameError}</small>}
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>부서</p>
                        <input
                            value={createDept}
                            onChange={e => {
                                const v = e.target.value;
                                setCreateDept(v);
                                if (!v.trim()) {
                                    setDeptError(null);
                                    return;
                                }
                                setDeptError(
                                    NAME_DEPT_REGEX.test(v)
                                        ? null
                                        : tx('부서는 영문/한글(공백 포함)만 입력할 수 있습니다.', 'Department must be Korean/English letters and spaces only.')
                                );
                            }}
                            placeholder={tx('부서를 입력하세요.', 'Enter department')}
                        />
                        {deptError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{deptError}</small>}
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>직급</p>
                        <input
                            value={createPosition}
                            onChange={e => setCreatePosition(e.target.value)}
                            placeholder={tx('직급을 입력하세요.', 'Enter position')}
                        />
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>보안등급</p>
                        <select value={createSecurityLevel} onChange={e => setCreateSecurityLevel(Number(e.target.value))}>
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                        </select>
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>{tx('비밀번호 (변경 시에만 입력)', 'Password (only if changing)')}</p>
                        <input
                            type="password"
                            value={createPassword}
                            onChange={e => setCreatePassword(e.target.value)}
                            placeholder={tx('새 비밀번호', 'New password')}
                        />
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>비밀번호 확인</p>
                        <input
                            type="password"
                            value={createPassword2}
                            onChange={e => setCreatePassword2(e.target.value)}
                            placeholder={tx('비밀번호 확인', 'Confirm password')}
                        />
                        {createPassword2.length > 0 &&
                            (createPassword === createPassword2 ? (
                                <p style={{ color: '#249c2aff', fontSize: 12 }}>{tx('비밀번호가 일치합니다.', 'Passwords match.')}</p>
                            ) : (
                                <p style={{ color: '#e21c1cff', fontSize: 12 }}>{tx('비밀번호가 일치하지 않습니다.', 'Passwords do not match.')}</p>
                            ))}
                    </label>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }} className={cx('okCancleBtn')}>
                        <button
                            onClick={handleSubmitEdit}
                            className={cx('status')}
                            style={{ padding: 8 }}
                            disabled={updateUser.isPending || (createPassword2.length > 0 && createPassword !== createPassword2)}>
                            {tx('변경', 'Update')}
                        </button>
                        <button
                            onClick={() => {
                                setIsEditOpen(false);
                                resetCreateForm();
                            }}
                            className={cx('status')}
                            style={{ padding: 8 }}>
                            {tx('취소', 'Cancel')}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default UserManagement;
