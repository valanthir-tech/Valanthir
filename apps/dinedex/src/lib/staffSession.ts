export interface StaffSession {
    accessToken: string;
    refreshToken: string;
    expiresAt: number; // Unix timestamp
    staffId: string;
    restaurantId: string;
    roleName: string;
}

const STORAGE_KEY = 'staff_session';

/**
 * Save staff session tokens
 * @param session The session data
 * @param rememberMe If true, persits in localStorage. If false, uses sessionStorage.
 */
export const saveSession = (session: StaffSession, rememberMe: boolean = true) => {
    const json = JSON.stringify(session);
    if (rememberMe) {
        localStorage.setItem(STORAGE_KEY, json);
        // Clear potentially existing session storage to avoid confusion
        sessionStorage.removeItem(STORAGE_KEY);
    } else {
        sessionStorage.setItem(STORAGE_KEY, json);
        // Clear potentially existing local storage to avoid confusion
        localStorage.removeItem(STORAGE_KEY);
    }

    // Also set legacy keys for backward compatibility (optional, but good for now)
    // We can choose to sync them or let the new hook handle auth.
    // The existing app uses 'staff_token' and 'staff_restaurant_id'
    // Let's UPDATE them so the rest of the app works immediately!
    const targetStorage = rememberMe ? localStorage : sessionStorage;
    targetStorage.setItem('staff_token', session.accessToken);
    targetStorage.setItem('staff_restaurant_id', session.restaurantId);
    targetStorage.setItem('staff_session_expires', session.expiresAt.toString());

    // Clean up the other storage
    const otherStorage = rememberMe ? sessionStorage : localStorage;
    otherStorage.removeItem('staff_token');
    otherStorage.removeItem('staff_restaurant_id');
    otherStorage.removeItem('staff_session_expires');
};

export const getSession = (): StaffSession | null => {
    // Check localStorage first
    let raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);

    // Check sessionStorage
    raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
};

export const clearSession = () => {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);

    // Clear legacy keys
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_restaurant_id');
    localStorage.removeItem('staff_session_expires');

    sessionStorage.removeItem('staff_token');
    sessionStorage.removeItem('staff_restaurant_id');
    sessionStorage.removeItem('staff_session_expires');
    sessionStorage.removeItem('staff_data');
};
