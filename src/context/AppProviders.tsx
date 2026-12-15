"use client";

import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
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

export function AppProviders({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<ThemeMode>("light");
    const [locale, setLocaleState] = useState<Locale>("vi");

    useEffect(() => {
        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "dark" || savedTheme === "light") {
            setTheme(savedTheme);
            document.documentElement.setAttribute("data-theme", savedTheme);
        }

        const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
        if (savedLocale === "vi" || savedLocale === "en") {
            setLocaleState(savedLocale);
            document.documentElement.lang = savedLocale;
        }
    }, []);

    function toggleTheme() {
        const next: ThemeMode = theme === "light" ? "dark" : "light";
        setTheme(next);
        document.documentElement.setAttribute("data-theme", next);
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
    }

    function setLocale(next: Locale) {
        setLocaleState(next);
        document.documentElement.lang = next;
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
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