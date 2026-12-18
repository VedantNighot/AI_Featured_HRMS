import { X, Ban, CheckCircle2 } from "lucide-react";

function CompanyStatusModal({
    isOpen,
    company,
    onClose,
    onConfirm,
    loading,
}) {
    if (!isOpen || !company) return null;

    const isActive = company.is_active;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={() => !loading && onClose()}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#272433]">

                <button
                    onClick={onClose}
                    disabled={loading}
                    aria-label="Close modal"
                    className="absolute right-4 top-4 rounded-lg p-2 text-gray-500 hover:bg-gray-500/10"
                >
                    <X size={20} />
                </button>

                {/* Status Icon */}
                <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${
                    isActive
                        ? "bg-red-500/10 text-red-500"
                        : "bg-green-500/10 text-green-500"
                }`}>
                    {isActive ? (
                        <Ban size={28} />
                    ) : (
                        <CheckCircle2 size={28} />
                    )}
                </div>

                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {isActive
                        ? "Deactivate Company?"
                        : "Activate Company?"}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                    Are you sure you want to{" "}
                    {isActive ? "deactivate" : "activate"}{" "}
                    <span className="font-semibold text-gray-900 dark:text-white">
                        {company.name}
                    </span>?
                </p>

                <div className={`mt-4 rounded-xl p-4 text-sm ${
                    isActive
                        ? "bg-red-500/10 text-red-500"
                        : "bg-green-500/10 text-green-500"
                }`}>
                    {isActive
                        ? "The company will be marked inactive. Existing company records will be retained."
                        : "The company will be marked active again."}
                </div>

                {/* Footer */}
                <div className="mt-6 flex justify-end gap-3">

                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                            isActive
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-green-600 hover:bg-green-700"
                        }`}
                    >
                        {loading
                            ? "Processing..."
                            : isActive
                                ? "Deactivate"
                                : "Activate"}
                    </button>

                </div>

            </div>
        </div>
    );
}

export default CompanyStatusModal;