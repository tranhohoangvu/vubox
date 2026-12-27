"use client";

import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useSyncExternalStore,
} from "react";
import { DICTIONARIES, Dictionary, Locale } from "@/i18n/dictionaries";
import { notifyStorageChange, subscribeStorage } from "@/lib/client-storage";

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
        subscribeStorage,
        getThemeSnapshot,
        (): ThemeMode => "light"
    );
    const locale = useSyncExternalStore<Locale>(
        subscribeStorage,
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
        notifyStorageChange();
    }

    function setLocale(next: Locale) {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        notifyStorageChange();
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