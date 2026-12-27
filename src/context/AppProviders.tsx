"use client";

import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useSyncExternalStore,
} from "react";
import { DICTIONARIES, Dictionary, Locale } from "@/i18n/dictionaries";

export type ThemeMode = "light" | "dark";

interface AppContextValue {
    theme: ThemeMode;
    toggleTheme: () => void;
    locale: Locale;
    setLocale: (next: Locale) => void;
    toggleLocale: () => void;
    t: Dictionary;
}

const AppContext = createContext<AppContextValue | null>(null);

const THEME_STORAGE_KEY = "vubox-theme";
const LOCALE_STORAGE_KEY = "vubox-locale";
const STORAGE_CHANGE_EVENT = "vubox-storage-change";

function subscribeToPrefs(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(STORAGE_CHANGE_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
    };
}

function getThemeSnapshot(): ThemeMode {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : "light";
}

function getLocaleSnapshot(): Locale {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved === "vi" || saved === "en" ? saved : "vi";
}

export function AppProviders({ children }: { children: ReactNode }) {
    const theme = useSyncExternalStore<ThemeMode>(
        subscribeToPrefs,
        getThemeSnapshot,
        (): ThemeMode => "light"
    );
    const locale = useSyncExternalStore<Locale>(
        subscribeToPrefs,
        getLocaleSnapshot,
        (): Locale => "vi"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    function toggleTheme() {
        const next: ThemeMode = theme === "light" ? "dark" : "light";
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
        window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    }

    function setLocale(next: Locale) {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    }

    function toggleLocale() {
        setLocale(locale === "vi" ? "en" : "vi");
    }

    return (
        <AppContext.Provider
            value={{
                theme,
                toggleTheme,
                locale,
                setLocale,
                toggleLocale,
                t: DICTIONARIES[locale] as Dictionary,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) {
        throw new Error("useApp must be used inside AppProviders");
    }
    return ctx;
}