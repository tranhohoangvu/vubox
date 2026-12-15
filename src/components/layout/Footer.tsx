export function Footer() {
    return (
        <footer className="mt-16 border-t border-neutral-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-neutral-800">VuBox</span>
                    <span>·</span>
                    <span>Tiện ích gọn nhẹ, không lưu dữ liệu lên máy chủ</span>
                </div>
                <div>Next.js · TypeScript</div>
            </div>
        </footer>
    );
}