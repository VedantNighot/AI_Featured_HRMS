import { X, Ban, CheckCircle2 } from "lucide-react";

function UserStatusModal({
    isOpen,
    user,
    loading,
    onClose,
    onConfirm,
}) {
    if (!isOpen || !user) return null;

    const isDeactivating = user.is_active;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#272433]">

                <div className="flex items-start justify-between">

                    <div className={`rounded-xl p-3 ${
                        isDeactivating
                            ? "bg-red-100 text-red-600 dark:bg-red-500/15"
                            : "bg-green-100 text-green-600 dark:bg-green-500/15"
                    }`}>
                        {isDeactivating
                            ? <Ban size={26} />
                            : <CheckCircle2 size={26} />}
                    </div>

                    <button
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                <h2 className="mt-5 text-xl font-semibold text-gray-900 dark:text-white">
                    {isDeactivating ? "Deactivate User" : "Activate User"}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                    Are you sure you want to {isDeactivating ? "deactivate" : "activate"}{" "}
                    <strong>{user.username}</strong>?
                </p>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {isDeactivating
                        ? "This user will lose access to the platform. Existing records will be preserved."
                        : "This user will regain account access, subject to their assigned permissions."}
                </p>

                <div className="mt-6 flex justify-end gap-3">

                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                            isDeactivating
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-green-600 hover:bg-green-700"
                        }`}
                    >
                        {loading
                            ? "Processing..."
                            : isDeactivating
                                ? "Deactivate User"
                                : "Activate User"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default UserStatusModal;