export const STORAGE_CHANGE_EVENT = "vubox-storage-change";

/**
 * Báo cho các component đang dùng useSyncExternalStore biết localStorage
 * vừa thay đổi trong cùng tab (sự kiện "storage" gốc chỉ bắn ở tab khác).
 */
export function notifyStorageChange(): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
}

export function subscribeStorage(callback: () => void): () => void {
    if (typeof window === "undefined") return () => {};

    window.addEventListener("storage", callback);
    window.addEventListener(STORAGE_CHANGE_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
    };
}
