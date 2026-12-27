"use client";

import { useSyncExternalStore } from "react";
import { isToolId, type ToolId } from "@/tools/registry";
import { notifyStorageChange, subscribeStorage } from "./client-storage";

const RECENT_TOOLS_STORAGE_KEY = "vubox-recent-tools";
const MAX_RECENT_TOOLS = 5;

// Tham chiếu ổn định để useSyncExternalStore không lặp render vô hạn
// (getSnapshot bắt buộc trả về cùng một tham chiếu nếu dữ liệu chưa đổi).
const EMPTY_RECENT: ToolId[] = [];
let cachedRaw: string | null = null;
let cachedTools: ToolId[] = EMPTY_RECENT;

function readRecentTools(): ToolId[] {
    if (typeof window === "undefined") return EMPTY_RECENT;

    let raw: string | null;
    try {
        raw = window.localStorage.getItem(RECENT_TOOLS_STORAGE_KEY);
    } catch {
        return EMPTY_RECENT;
    }

    if (raw === cachedRaw) return cachedTools;
    cachedRaw = raw;

    if (!raw) {
        cachedTools = EMPTY_RECENT;
        return cachedTools;
    }

    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            cachedTools = EMPTY_RECENT;
            return cachedTools;
        }

        const valid: ToolId[] = [];
        for (const item of parsed) {
            if (
                typeof item === "string" &&
                isToolId(item) &&
                !valid.includes(item)
            ) {
                valid.push(item);
                if (valid.length >= MAX_RECENT_TOOLS) break;
            }
        }

        cachedTools = valid.length > 0 ? valid : EMPTY_RECENT;
    } catch {
        cachedTools = EMPTY_RECENT;
    }

    return cachedTools;
}

function getServerRecentTools(): ToolId[] {
    return EMPTY_RECENT;
}

export function recordRecentTool(toolId: ToolId): void {
    if (typeof window === "undefined") return;

    const current = readRecentTools();
    const next = [toolId, ...current.filter((id) => id !== toolId)].slice(
        0,
        MAX_RECENT_TOOLS
    );
    const nextRaw = JSON.stringify(next);

    try {
        if (window.localStorage.getItem(RECENT_TOOLS_STORAGE_KEY) === nextRaw) {
            return;
        }
        window.localStorage.setItem(RECENT_TOOLS_STORAGE_KEY, nextRaw);
    } catch {
        return;
    }

    notifyStorageChange();
}

export function getRecentToolsSnapshot(): ToolId[] {
    return readRecentTools();
}

export function useRecentTools(): ToolId[] {
    return useSyncExternalStore(
        subscribeStorage,
        getRecentToolsSnapshot,
        getServerRecentTools
    );
}
