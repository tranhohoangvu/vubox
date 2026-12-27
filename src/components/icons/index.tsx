import type { ReactNode, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
    size?: number;
}

function IconBase({
    size = 18,
    children,
    ...props
}: IconProps & { children: ReactNode }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            {...props}
        >
            {children}
        </svg>
    );
}

export function SunIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </IconBase>
    );
}

export function MoonIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </IconBase>
    );
}

export function MenuIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M4 7h16M4 12h16M4 17h16" />
        </IconBase>
    );
}

export function CloseIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M18 6 6 18M6 6l12 12" />
        </IconBase>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </IconBase>
    );
}

export function SearchIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </IconBase>
    );
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </IconBase>
    );
}

export function ArrowLeftIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M19 12H5M11 6l-6 6 6 6" />
        </IconBase>
    );
}

export function ArrowUpIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 19V5M6 11l6-6 6 6" />
        </IconBase>
    );
}

export function ArrowDownIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 5v14M6 13l6 6 6-6" />
        </IconBase>
    );
}

export function ChevronRightIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="m9 6 6 6-6 6" />
        </IconBase>
    );
}

export function ChevronDownIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="m6 9 6 6 6-6" />
        </IconBase>
    );
}

export function UploadIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </IconBase>
    );
}

export function DownloadIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 4v12M7 11l5 5 5-5" />
            <path d="M4 20h16" />
        </IconBase>
    );
}

export function CopyIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </IconBase>
    );
}

export function CheckIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="m5 12 4.5 4.5L19 7" />
        </IconBase>
    );
}

export function RotateCwIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
        </IconBase>
    );
}

export function TrashIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
            <path d="M10 11v5M14 11v5" />
        </IconBase>
    );
}

export function ZoomInIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
        </IconBase>
    );
}

export function ScissorsIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M8.1 7.9 20 20M8.1 16.1 20 4" />
        </IconBase>
    );
}

export function ShieldIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z" />
            <path d="m9 12 2 2 4-4" />
        </IconBase>
    );
}

export function LockIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            <path d="M12 15v2" />
        </IconBase>
    );
}

export function FileTextIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
            <path d="M14 3v6h6M8 13h8M8 17h5" />
        </IconBase>
    );
}

export function ImagesIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <rect x="3" y="5" width="16" height="14" rx="2" />
            <circle cx="8" cy="10" r="1.4" />
            <path d="m3 16 4.5-4.2L13 17l3-2.6 3 2.6" />
            <path d="M21 8v9a3 3 0 0 1-3 3" />
        </IconBase>
    );
}

export function CodeIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
        </IconBase>
    );
}

export function LayersIcon(props: IconProps) {
    return (
        <IconBase {...props}>
            <path d="m12 3 9 5-9 5-9-5 9-5Z" />
            <path d="m3 13 9 5 9-5" />
            <path d="m3 17 9 5 9-5" />
        </IconBase>
    );
}
