import { useSyncExternalStore } from 'react';

type AvatarState = {
    avatarIndex: number;
    initialOnly: boolean;
};

const AVATAR_KEY = 'user_avatar_index';
const AVATAR_TEXT_ONLY_KEY = 'user_avatar_text_only';

let state: AvatarState = {
    avatarIndex: 1,
    initialOnly: false,
};

const subscribers = new Set<() => void>();

function notifyAll() {
    subscribers.forEach(cb => cb());
}

function readFromStorage(): AvatarState {
    let avatarIndex = 1;
    let initialOnly = false;
    if (typeof window !== 'undefined') {
        const savedIndex = window.localStorage.getItem(AVATAR_KEY);
        if (savedIndex) {
            const n = Number(savedIndex);
            if (!Number.isNaN(n) && n >= 1 && n <= 11) {
                avatarIndex = n;
            }
        }
        const savedInitial = window.localStorage.getItem(AVATAR_TEXT_ONLY_KEY);
        if (savedInitial === 'true') {
            initialOnly = true;
        }
    }
    return { avatarIndex, initialOnly };
}

// initialize once
state = readFromStorage();

export function setAvatarIndex(nextIndex: number) {
    if (nextIndex < 1) {
        nextIndex = 1;
    }
    if (nextIndex > 11) {
        nextIndex = 11;
    }
    state = { ...state, avatarIndex: nextIndex };
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(AVATAR_KEY, String(nextIndex));
    }
    notifyAll();
}

export function setInitialOnly(next: boolean) {
    state = { ...state, initialOnly: next };
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(AVATAR_TEXT_ONLY_KEY, next ? 'true' : 'false');
    }
    notifyAll();
}

function subscribe(callback: () => void) {
    subscribers.add(callback);
    return () => {
        subscribers.delete(callback);
    };
}

function getSnapshot(): AvatarState {
    return state;
}

function getServerSnapshot(): AvatarState {
    return { avatarIndex: 1, initialOnly: false };
}

export function useAvatar() {
    const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    return {
        avatarIndex: snap.avatarIndex,
        initialOnly: snap.initialOnly,
        setAvatarIndex,
        setInitialOnly,
    };
}









