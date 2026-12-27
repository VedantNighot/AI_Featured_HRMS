import { X, Ban, CheckCircle2 } from "lucide-react";

function DepartmentStatusModal({
    isOpen,
    department,
    loading,
    onClose,
    onConfirm
}) {

    if (!isOpen || !department) return null;

    const isDeactivating = department.is_active;

    const handleClose = () => {
        if (!loading) onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="department-status-title"
                className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-[#272433]"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-white/10">

                    <h2
                        id="department-status-title"
                        className="text-lg font-semibold text-gray-900 dark:text-white"
                    >
                        {isDeactivating
                            ? "Deactivate Department"
                            : "Activate Department"}
                    </h2>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Modal Body */}
                <div className="space-y-4 p-6 text-center">

                    <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                        isDeactivating
                            ? "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                            : "bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400"
                    }`}>
                        {isDeactivating
                            ? <Ban size={30} />
                            : <CheckCircle2 size={30} />}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Are you sure?
                    </h3>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Are you sure you want to{" "}
                        {isDeactivating ? "deactivate" : "activate"}{" "}
                        <span className="break-words font-semibold text-gray-900 dark:text-white">
                            {department.name}
                        </span>
                        ?
                    </p>

                    <div className={`rounded-xl p-4 text-sm ${
                        isDeactivating
                            ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                            : "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    }`}>
                        {isDeactivating
                            ? "The department will be marked as inactive. Existing records will not be deleted."
                            : "The department will be marked as active again."}
                    </div>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-5 dark:border-white/10">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleClose}
                        className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            isDeactivating
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-green-600 hover:bg-green-700"
                        }`}
                    >
                        {loading
                            ? "Processing..."
                            : isDeactivating
                                ? "Deactivate"
                                : "Activate"}
                    </button>

                </div>

            </div>
        </div>
    );
}

export default DepartmentStatusModal;