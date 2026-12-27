"use client";

import { ChangeEvent, DragEvent, ReactNode, RefObject, useRef, useState } from "react";
import { UploadIcon } from "@/components/icons";

interface DropzoneProps {
    accept?: string;
    multiple?: boolean;
    onFiles: (files: File[]) => void;
    children: ReactNode;
    inputRef?: RefObject<HTMLInputElement | null>;
    className?: string;
}

export function Dropzone({
    accept,
    multiple = false,
    onFiles,
    children,
    inputRef,
    className = "",
}: DropzoneProps) {
    const localInputRef = useRef<HTMLInputElement | null>(null);
    const resolvedInputRef = inputRef ?? localInputRef;
    const [isDragging, setIsDragging] = useState(false);

    function emitFiles(files: FileList | File[] | null) {
        if (!files) return;
        const list = Array.from(files);
        if (list.length === 0) return;
        onFiles(list);
    }

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
        emitFiles(e.target.files);
        e.target.value = "";
    }

    function handleDrop(e: DragEvent<HTMLLabelElement>) {
        e.preventDefault();
        setIsDragging(false);
        emitFiles(e.dataTransfer.files);
    }

    return (
        <label
            onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
            }}
            onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setIsDragging(false);
                }
            }}
            onDrop={handleDrop}
            className={`rp-dropzone ${isDragging ? "is-dragging" : ""} ${className}`.trim()}
        >
            <UploadIcon size={20} className="rp-dropzone-icon" />
            {children}
            <input
                ref={resolvedInputRef}
                type="file"
                accept={accept}
                multiple={multiple}
                onChange={handleChange}
                className="sr-only"
            />
        </label>
    );
}
