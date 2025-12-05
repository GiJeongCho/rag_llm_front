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

const cx = classNames.bind(styles);

const DEFAULT_PAGE_SIZE = 20;

const UserManagement = () => {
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
    };

    const handleSubmitCreate = async () => {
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
            <h1 className={cx('title')}>사용자 관리</h1>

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
                    로딩 중...
                </div>
            )}
            {isError && (
                <div className={cx('status')} style={{ padding: 16 }}>
                    목록을 불러오지 못했습니다.
                </div>
            )}

            {!isLoading && !isError && (
                <>
                    <UsersTable items={displayItems} selectedIds={selectedIds} onToggleSelect={handleToggleSelect} />
                    {/* <LoadMore page={page} total={total} pageSize={DEFAULT_PAGE_SIZE} onLoadMore={handleLoadMore} /> */}
                </>
            )}

            <Modal isOpen={isWarningOpen} onClose={() => setIsWarningOpen(false)} title="이미 퇴사 처리된 사용자">
                <div style={{ padding: 12, fontSize: 16 }}>이미 퇴사 처리된 사용자가 선택되어 있어요. 재직자만 선택한 뒤 다시 시도해 주세요.</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('okBtn')} onClick={() => setIsWarningOpen(false)}>
                        확인
                    </button>
                </div>
            </Modal>

            <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="퇴사 처리">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>퇴사일(미입력 시 서버 현재시각 적용):</p>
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
                            퇴사 처리
                        </button>
                        <button onClick={() => setIsDeleteOpen(false)} className={cx('quitBtn')} style={{ padding: 8, height: '40px' }}>
                            취소
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="사용자 추가" size="md">

            <form
        onSubmit={e => {
            e.preventDefault(); // 페이지 새로고침 방지
            handleSubmitCreate();
        }}
    >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className={cx('userCreateModal')}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }} className={cx('userOrAdminBtn')}>
                        <button
                            onClick={() => setCreateRole('user')}
                            className={cx('status')}
                            style={{
                                background: createRole === 'user' ? 'var(--color-primary)' : undefined,
                                color: createRole === 'user' ? '#fff' : undefined,
                            }}>
                            사용자
                        </button>
                        <button
                            onClick={() => setCreateRole('admin')}
                            className={cx('status')}
                            style={{
                                background: createRole === 'admin' ? 'var(--color-primary)' : undefined,
                                color: createRole === 'admin' ? '#fff' : undefined,
                            }}>
                            관리자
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
                                        setCreateUsername(e.target.value);
                                        setUsernameCheck('idle');
                                    }}
                                    placeholder="아이디를 입력하세요."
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
                                    중복 확인
                                </button>
                            </div>
                            <p className={cx('desc')}>6자~20자의 영문 혹은 영문과 숫자를 조합</p>
                        </div>
                        {usernameCheck === 'ok' && <p style={{ color: '#2e7d32', fontSize: 12 }}>사용 가능한 아이디입니다.</p>}
                        {usernameCheck === 'duplicated' && <p style={{ color: '#d32f2f', fontSize: 12 }}>이미 사용 중인 아이디입니다.</p>}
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
                                setNameError(NAME_DEPT_REGEX.test(v) ? null : '이름은 영문/한글(공백 포함)만 입력할 수 있습니다.');
                            }}
                            placeholder="이름을 입력하세요."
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
                                setDeptError(NAME_DEPT_REGEX.test(v) ? null : '부서는 영문/한글(공백 포함)만 입력할 수 있습니다.');
                            }}
                            placeholder="부서를 입력하세요."
                            required 
                        />
                        {deptError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{deptError}</small>}
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>직급</p>
                        <input value={createPosition} onChange={e => setCreatePosition(e.target.value)} placeholder="직급을 입력하세요." required />
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>보안등급</p>
                        <select value={createSecurityLevel} onChange={e => setCreateSecurityLevel(Number(e.target.value))} required >
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                        </select>
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>비밀번호</p>
                        <input type="password" value={createPassword} onChange={e => setCreatePassword(e.target.value)} placeholder="비밀번호를 입력하세요." required />
                        <p className={cx('desc')}>8자~20자의 영문/숫자/특수문자(공백제외)를 조합</p>
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>비밀번호 확인</p>
                        <input type="password" value={createPassword2} onChange={e => setCreatePassword2(e.target.value)} placeholder="비밀번호 확인" required />
                        {createPassword2.length > 0 &&
                            (createPassword === createPassword2 ? (
                                <p style={{ color: '#249c2aff', fontSize: 12 }}>비밀번호가 일치합니다.</p>
                            ) : (
                                <p style={{ color: '#e21c1cff', fontSize: 12 }}>비밀번호가 일치하지 않습니다.</p>
                            ))}
                    </label>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }} className={cx('okCancleBtn')}>
                        <button
                            onClick={handleSubmitCreate}
                            className={cx('status')}
                            style={{ padding: 8 }}
                            disabled={createUser.isPending || usernameCheck === 'duplicated' || !!nameError || !!deptError}>
                            추가
                        </button>
                        <button
                            onClick={() => {
                                setIsCreateOpen(false);
                                resetCreateForm();
                            }}
                            className={cx('status')}
                            style={{ padding: 8 }}>
                            취소
                        </button>
                    </div>
                </div>

                </form>
            </Modal>

            <Modal isOpen={isEditGuardOpen} onClose={() => setIsEditGuardOpen(false)} title="변경 안내">
                <div style={{ padding: 12 }}>두 명 이상 선택되어 있습니다. 사용자 변경은 한 명씩만 가능합니다.</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                    <button className={cx('okBtn')} onClick={() => setIsEditGuardOpen(false)}>
                        확인
                    </button>
                </div>
            </Modal>

            <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="사용자 정보 변경" size="md">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className={cx('userCreateModal')}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }} className={cx('userOrAdminBtn')}>
                        <button
                            onClick={() => setCreateRole('user')}
                            className={cx('status')}
                            style={{
                                background: createRole === 'user' ? 'var(--color-primary)' : undefined,
                                color: createRole === 'user' ? '#fff' : undefined,
                            }}>
                            사용자
                        </button>
                        <button
                            onClick={() => setCreateRole('admin')}
                            className={cx('status')}
                            style={{
                                background: createRole === 'admin' ? 'var(--color-primary)' : undefined,
                                color: createRole === 'admin' ? '#fff' : undefined,
                            }}>
                            관리자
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
                                    placeholder="아이디"
                                    disabled
                                />
                                <button className={cx('status', 'idBtn')} style={{ padding: 6 }} disabled>
                                    중복 확인
                                </button>
                            </div>
                            <p className={cx('desc')}>아이디는 변경할 수 없습니다.</p>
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
                                setNameError(NAME_DEPT_REGEX.test(v) ? null : '이름은 영문/한글(공백 포함)만 입력할 수 있습니다.');
                            }}
                            placeholder="이름을 입력하세요."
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
                                setDeptError(NAME_DEPT_REGEX.test(v) ? null : '부서는 영문/한글(공백 포함)만 입력할 수 있습니다.');
                            }}
                            placeholder="부서를 입력하세요."
                        />
                        {deptError && <small style={{ color: '#e21c1c', fontSize: 12 }}>{deptError}</small>}
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>직급</p>
                        <input value={createPosition} onChange={e => setCreatePosition(e.target.value)} placeholder="직급을 입력하세요." />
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
                        <p>비밀번호 (변경 시에만 입력)</p>
                        <input type="password" value={createPassword} onChange={e => setCreatePassword(e.target.value)} placeholder="새 비밀번호" />
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p>비밀번호 확인</p>
                        <input type="password" value={createPassword2} onChange={e => setCreatePassword2(e.target.value)} placeholder="비밀번호 확인" />
                        {createPassword2.length > 0 &&
                            (createPassword === createPassword2 ? (
                                <p style={{ color: '#249c2aff', fontSize: 12 }}>비밀번호가 일치합니다.</p>
                            ) : (
                                <p style={{ color: '#e21c1cff', fontSize: 12 }}>비밀번호가 일치하지 않습니다.</p>
                            ))}
                    </label>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }} className={cx('okCancleBtn')}>
                        <button
                            onClick={handleSubmitEdit}
                            className={cx('status')}
                            style={{ padding: 8 }}
                            disabled={updateUser.isPending || (createPassword2.length > 0 && createPassword !== createPassword2)}>
                            변경
                        </button>
                        <button
                            onClick={() => {
                                setIsEditOpen(false);
                                resetCreateForm();
                            }}
                            className={cx('status')}
                            style={{ padding: 8 }}>
                            취소
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default UserManagement;
