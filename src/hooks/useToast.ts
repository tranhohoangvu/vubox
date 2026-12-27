"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useToast(duration = 2000) {
    const [notice, setNotice] = useState("");
    const timerRef = useRef<number | null>(null);

    const showToast = useCallback(
        (message: string, customDuration?: number) => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
            setNotice(message);
            timerRef.current = window.setTimeout(
                () => {
                    setNotice("");
                    timerRef.current = null;
                },
                customDuration ?? duration
            );
        },
        [duration]
    );

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    return { notice, showToast };
}
