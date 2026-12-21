import { X, Ban, CheckCircle2 } from "lucide-react";

function MembershipStatusModal({
    isOpen,
    membership,
    loading,
    onClose,
    onConfirm,
}) {
    if (!isOpen || !membership) return null;

    const isDeactivating = membership.is_active;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#272433]">

                {/* Status Icon and Close Button */}
                <div className="flex items-start justify-between">

                    <div className={`rounded-xl p-3 ${isDeactivating
                        ? "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                        : "bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400"
                        }`}>
                        {isDeactivating
                            ? <Ban size={26} />
                            : <CheckCircle2 size={26} />}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Confirmation Message */}
                <div className="mt-5">

                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {isDeactivating
                            ? "Deactivate Membership"
                            : "Activate Membership"}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                        Are you sure you want to {isDeactivating ? "deactivate" : "activate"} the membership for{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                            {membership.company_name}
                        </span>?
                    </p>

                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                        {isDeactivating
                            ? "The user will lose access to this company. Existing records and other company memberships will remain unaffected."
                            : "The user will regain access to this company, provided their account and the company are active."}
                    </p>

                </div>

                {/* Modal Footer */}
                <div className="mt-6 flex justify-end gap-3">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${isDeactivating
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

export default MembershipStatusModal;